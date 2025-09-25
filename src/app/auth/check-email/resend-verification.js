"use client";

import { useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import {  resendVerificationEmail } from "@/actions/authActions";

export default function ResendVerification(email) {


  const router = useRouter();
  const [cooldown, setCooldown] = useState(0);
  const [isPending, startTransition] = useTransition();

  // countdown timer for resend button
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResend = () => {
    startTransition(async () => {
      const result = await resendVerificationEmail(email);
      if (result.success) {
        toast.success(result.message, { position: "bottom-right" });
        setCooldown(120); // 2-minute cooldown
      } else {
        toast.error(result.message || "Something went wrong", { position: "bottom-right" });
      }
    });
  };

  return (
    <>

        <CardContent className="flex flex-col items-center gap-3">
          <Button
            onClick={handleResend}
            disabled={cooldown > 0 || isPending}
            className="w-full"
          >
            {cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend Verification Email"}
          </Button>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => router.push("/auth/login")}
          >
            Back to Login
          </Button>
        </CardContent>

        
    </>
  );
}
