"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useRef } from "react";

export function SessionWatcher() {

  const { data: session, status } = useSession();
  
  // Use a ref to store the previous status
  const previousStatus = useRef(status);

  useEffect(() => {
    // Check if the status has changed from "authenticated" to "unauthenticated"
    if (previousStatus.current === "authenticated" && status === "unauthenticated") {
      // This indicates a backend-initiated logout.
      // Force a full sign-out to clear everything and redirect.
      signOut({ callbackUrl: "/auth/login?error=SessionExpired" });
    }

    // Update the ref for the next check
    previousStatus.current = status;
  }, [status]);

  // This component doesn't render anything visible
  return null;
}