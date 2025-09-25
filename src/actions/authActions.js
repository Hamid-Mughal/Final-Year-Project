"use server";

import { auth, signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";
import bcryptjs from "bcryptjs"
import { adminSignInSchema, candidateSignInSchema, candidateSignUpSchema, forgotPasswordSchema, organizationSignInSchema, organizationSignUpSchema, resetPasswordSchema } from "@/lib/zod";
import { prisma } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { emailTemplates } from "@/lib/template";
import crypto from "crypto";
import { generateRandomToken, sha256 } from "@/lib/token";
import { cookies } from "next/headers";


async function validateCredentials({ email, password, taxId, accessCode, type }) {

  const role = type;
  let parsedCredentials;

  // Schema validation
  switch (role) {
    case "CANDIDATE":
      parsedCredentials = candidateSignInSchema.safeParse({
        email,
        password,
      });
      break;
    case "ORGANIZATION_OWNER":
      parsedCredentials = organizationSignInSchema.safeParse({
        email,
        password,
        taxId,
      });
      break;
    case "ADMIN":
      parsedCredentials = adminSignInSchema.safeParse({
        email,
        password,
        accessCode,
      });
      break;
    default:
      return { success: false, message: "Invalid user type" };
  }

  if (!parsedCredentials?.success) {
    console.error("Invalid credentials", parsedCredentials?.error);
    return { success: false, message: "Please check your input fields" };
  }

  // User existence check
  const user = await prisma.user.findUnique({
    where: { email, role },
  });

  if (!user) {
    return { success: false, message: "No account found against this email and role" };
  }

  if (user?.status !== "ACTIVE") {
    return { success: false, message: "Your account status is not active" };
  }




  if (!user.password) {
    return { success: false, message: "Account setup incomplete" };
  }

  // Password validation
  const isPasswordValid = await bcryptjs.compare(password, user.password);
  if (!isPasswordValid) {
    return { success: false, message: "Incorrect password" };
  }

  if (!user.isEmailVerified) {
    return { success: false, message: "Please verify your email before logging in" }
  }

  // Role-specific validations
  if (role === "ORGANIZATION_OWNER") {
    const organization = await prisma.organization.findUnique({
      where: { userId: user.id },
      select: { id: true, taxId: true, status: true },
    });

    if (!organization) {
      return { success: false, message: "Organization not found for this user" };
    }

    if (organization.taxId !== taxId) {
      return { success: false, message: "Tax ID does not match our records" };
    }

    if (organization.status !== "ACTIVE") {
      return { success: false, message: "Your organization status is not active" }
    }
  }

  if (role === "ADMIN" && user.accessCode !== accessCode) {
    return { success: false, message: "Invalid access code" };
  }

  return { success: true };
}


export async function handleCredentialsSignin({ email, password, taxId, accessCode, type }) {

  try {
    // Pre-validate credentials before calling NextAuth
    const validationResult = await validateCredentials({ email, password, taxId, accessCode, type });

    if (!validationResult.success) {
      return { message: validationResult.message };
    }

    // Only call NextAuth if pre-validation passes
    const res = await signIn("credentials", {
      email,
      password,
      taxId,
      accessCode,
      type,
      redirect: false,
    });

    if (res?.error) {
      return { message: "Authentication failed. Please try again." };
    }

    return { success: true };

  } catch (error) {
    console.error("Auth error:", error);

    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { message: "Authentication failed" };
        default:
          return { message: "Something went wrong" };
      }
    }

    return { message: "Something went wrong. Please try again." };
  }

}

export async function handleGithubSignin() {
  await signIn("github", { redirectTo: "/" })
}
export async function handleSignOut() {
  await signOut({ redirect: false });
}

export async function handleSignUp({ name, email, password, taxId, type }) {
  try {

    const role = type;
    let parsedCredentials;

    switch (role) {
      case "ORGANIZATION_OWNER":
        parsedCredentials = organizationSignUpSchema.safeParse(
          {
            name,
            email,
            password,
            taxId
          });
        break;
      case "CANDIDATE":
        parsedCredentials = candidateSignUpSchema.safeParse(
          {
            name,
            email,
            password
          }
        );

        break;
    }

    if (!parsedCredentials?.success) {
      console.error("Invalid credentials", parsedCredentials?.error);
      return null;
    }


    // check if the email is already taken
    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return { success: false, message: "User with this email is already registerd." };
    }

    // hash the password
    const hashedPassword = await bcryptjs.hash(password, 10);

    if (role === "ORGANIZATION_OWNER") {

      const taxIdExists = await prisma.organization.findUnique({
        where: {
          taxId: taxId
        }
      });

      if (taxIdExists) {
        return { success: false, message: "This taxId is already associated with an organization" }
      }
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role,
        isEmailVerified: false,
      },
    });

    if (role === "ORGANIZATION_OWNER") {

      const newOrganization = await prisma.organization.create({
        data: {
          name: name,
          taxId: taxId,
          user: {
            connect: {
              id: user.id
            }
          }
        }
      });

      await prisma.user.update({
        where: {
          id: user.id
        },
        data: {
          organizationId: newOrganization.id
        }
      })
    }

    //  Generate token & save hash
    const token = generateRandomToken(32);
    const tokenHash = sha256(token);
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerifyTokenHash: tokenHash,
        emailVerifyExpiry: expires,
        emailVerifyLastSent: new Date(),
      },
    });

    // Send email with link
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
    const verifyUrl = `${baseUrl}/api/verify-email?token=${token}`;
    const { subject, html } = emailTemplates.emailVericationTemplate(verifyUrl);
    await sendMail({ to: email, subject, html })


    // set secure temp cookie with email
    const cookieStore = await cookies();
    cookieStore.set("pending_email", email, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 60 * 10, // expires in 10 mins
      path: "/",   // available on all pages
    });


    return { success: true, message: "Check your email to verify your account." };
  } catch (error) {
    console.error("Error creating account:", error);
    return { success: false, message: "An unexpected error occurred. Please try again." };
  }
}


export async function resendVerificationEmail(data) {

  const { email } = data

  try {
    // Find user
    const user = await prisma.user.findUnique({
      where: {
        email
      },
    });

    if (!user) {
      return { success: false, message: "User not found." };
    }

    if (user.isEmailVerified) {
      return { success: false, message: "Email is already verified." };
    }

    const COOLDOWN_MS = 2 * 60 * 1000; // 2 minutes
    const now = new Date();
    if (user.emailVerifyLastSent && now.getTime() - user.emailVerifyLastSent.getTime() < COOLDOWN_MS) {
      return { success: false, message: "Please wait before requesting again." };
    }

    // Generate new token
    const token = generateRandomToken(32);
    const tokenHash = sha256(token);
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry

    // Save new token
    await prisma.user.update({
      where: { email },
      data: {
        emailVerifyTokenHash: tokenHash,
        emailVerifyExpiry: expires,
        emailVerifyLastSent: new Date(),
      },
    });

    // Send email
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
    const verifyUrl = `${baseUrl}/api/verify-email?token=${token}`;
    const { subject, html } = emailTemplates.emailVericationTemplate(verifyUrl);

    await sendMail({ to: email, subject, html });

    return { success: true, message: "Verification email resent." };
  } catch (error) {
    console.error("Error resending verification email:", error);
    return { success: false, message: "Could not resend email. Please try again." };
  }
}

export async function requestPasswordReset({ email }) {

  try {

    const parsedCredentials = forgotPasswordSchema.safeParse({ email })

    if (!parsedCredentials?.success) {
      console.error("Invalid credentials", parsedCredentials?.error);
      return null;
    }


    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return { success: false, message: "No account found against this email." };

    const now = new Date();

    // Rate limit: Allow 1 request every 60 seconds
    if (user.resetTokenSentAt && now.getTime() - user.resetTokenSentAt.getTime() < 60 * 1000) {
      return {
        success: false,
        message: "Please wait at least 60 seconds before requesting another OTP.",
      };
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const expiry = new Date(now.getTime() + 10 * 60 * 1000); // 10 min

    await prisma.user.update({
      where: { email },
      data: {
        resetToken: otp,
        resetTokenExpiry: expiry,
        resetTokenSentAt: now,
      },
    });

    const { subject, html } = emailTemplates.otpTemplate(otp, user.name);
    await sendMail({ to: email, subject, html });

    return { success: true, message: "OTP sent to your email." };

  } catch (error) {

    return { success: false, message: "An error occurred while sending an OTP." };
  }

}


export async function verifyOtpAndReset({
  email,
  otp,
  newPassword,
}) {

  try {

    const parsedCredentials = resetPasswordSchema.safeParse({ email, password: newPassword })

    if (!parsedCredentials?.success) {
      console.error("Invalid credentials", parsedCredentials?.error);
      return null;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (
      !user ||
      user.resetToken !== otp ||
      !user.resetTokenExpiry ||
      new Date() > user.resetTokenExpiry
    ) {
      return { success: false, message: "Invalid or expired OTP." };
    }

    const hashedPassword = await bcryptjs.hash(newPassword, 10);

    await prisma.user.update({
      where: { email },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
        resetTokenSentAt: null,
      },
    });

    return { success: true, message: "Password has been reset successfully." };


  } catch (error) {
    console.error(error);
    return { success: false, message: "An error occurred while reseting password." };

  }
}
