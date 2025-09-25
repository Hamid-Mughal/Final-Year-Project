"use server";

import { unstable_update } from "@/auth";

import { authenticatedAction } from "@/lib/action";
import { UTApi } from "uploadthing/server";
const utapi = new UTApi();


/**
 * Securely stores a file key in the user's session by sending a simple payload.
 */
export async function storeUnsavedFileInSession(fileKey) {
  return authenticatedAction(async (user) => {
    // Send a simple, flat object. This is much cleaner.
    await unstable_update({ tempFileKey: fileKey });
    return { success: true };
  });
}

/**
 * Securely deletes an unsaved file by checking against the session.
 */
export async function deleteUnsavedFile(fileKey) {
  return authenticatedAction(async (user) => {
    // AUTHORIZATION: Check if the file to delete matches the one in the user's secure session.
    if (!user.tempFileKey || user.tempFileKey !== fileKey) {
      return { success: false, message: "Forbidden: You do not have permission to delete this file." };
    }

    try {
      await utapi.deleteFiles(fileKey);
      // Clear the key by sending `null`
      await unstable_update({ tempFileKey: null });
      return { success: true, message: "Unsaved file removed successfully." };
    } catch (error) {
      console.error("UploadThing deletion error:", error);
      return { success: false, message: "Failed to delete file" };
    }
  }, ["ADMIN", "ORGANIZATION_OWNER", "CANDIDATE"]);
}