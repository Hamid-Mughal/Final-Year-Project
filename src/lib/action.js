"use server";

import { auth } from "@/auth"; 

export async function authenticatedAction(action, requiredRoles = []) {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return { success: false, message: "Unauthorized: You must be logged in." };
  }

  if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
    return { success: false, message: "Forbidden: You don't have the required permissions." };
  }

  return action(user);
}