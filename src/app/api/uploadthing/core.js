import { createUploadthing } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { getUserFromRequest } from "@/lib/auth"; 

const f = createUploadthing();

export const ourFileRouter = {
  imageUploader: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(async ({ req }) => {
      const user = await getUserFromRequest(req);
      if (!user) throw new UploadThingError("Unauthorized");
    //   if (user.role !== "ADMIN" && user.role !== "ORGANIZATION_OWNER") {
    //     throw new UploadThingError("Only admins or organizations can upload images.");
    //   }
      return { userId: user.id };
    })
    .onUploadComplete(async ({ file, metadata }) => {
      return {
        uploadedBy: metadata.userId,
        url: file.ufsUrl,
        key: file.key,
      };
    }),

  resumeUploader: f({
    pdf: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(async ({ req }) => {
      const user = await getUserFromRequest(req);
      if (!user) throw new UploadThingError("Unauthorized");
      return { userId: user.id };
    })
    .onUploadComplete(async ({ file, metadata }) => {
      return {
        uploadedBy: metadata.userId,
        url: file.ufsUrl,
        key: file.key,
      };
    }),
};
