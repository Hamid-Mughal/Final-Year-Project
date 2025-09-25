import { prisma } from "@/lib/db";
import { sha256 } from "@/lib/token";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(req) {

  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/auth/login?verified=0&reason=missing_token", req.url));
  }

  const tokenHash = sha256(token);

  const user = await prisma.user.findFirst({
    where: {
      emailVerifyTokenHash: tokenHash,
      emailVerifyExpiry: { gt: new Date() },
    },
  });

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login?verified=0&reason=invalid_or_expired", req.url));
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      emailVerified: new Date(),
      emailVerifyTokenHash: null,
      emailVerifyExpiry: null,
    },
  });


  // remove temp cookie
  const cookieStore = await cookies();
  cookieStore.delete("pending_email");


  return NextResponse.redirect(new URL("/auth/login?verified=1", req.url));
}
