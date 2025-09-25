import { Card, CardHeader, CardFooter } from "@/components/ui/card";
import { MailCheck } from "lucide-react";
import { cookies } from "next/headers";
import ResendVerification from "./resend-verification";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function CheckEmailPage() {

  const cookieStore = await cookies();
  const pendingEmail = cookieStore.get("pending_email")?.value;

  if (!pendingEmail) {
    redirect("/auth/login");
  }

  // Check if user is already verified
  const user = await prisma.user.findUnique({
    where: { email: pendingEmail },
    select: { isEmailVerified: true },
  });

  if (!user) {
    redirect("/auth/login"); 
  }

  if (user.isEmailVerified) {
    redirect("/auth/login");
  }


  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-white p-4">
      <Card className="w-full max-w-md shadow-lg rounded-2xl border border-gray-200 bg-white">
        <CardHeader className="flex flex-col items-center text-center p-6">
          <MailCheck className="w-12 h-12 text-blue-600 mb-4" />
          <h2 className="text-xl font-semibold">Check your email</h2>
          <p className="text-gray-600 mt-2">
            We sent a verification link to <span className="font-medium">{pendingEmail}</span>.
          </p>
        </CardHeader>

        <ResendVerification email={pendingEmail} />

        <CardFooter className="text-center text-sm text-gray-500">
          Did not get the email? Check your spam folder.
        </CardFooter>
      </Card>
    </div>
  );
}
