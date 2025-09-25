"use client";

import { UploadButton } from "@uploadthing/react";
import { useState } from "react";
// import "@uploadthing/react/styles.css";
import { toast } from "react-hot-toast";

export default function ResumeUploader({ onUpload }) {
    return (
        <UploadButton
            content={{
                button({ ready, isUploading, uploadProgress }) {
                    if (isUploading) return `${uploadProgress} %`
                    if (ready) return "Browse Files"
                    return "Loading..."
                }
            }}

            endpoint="resumeUploader"
            onClientUploadComplete={(res) => {
                if (!res || res.length === 0) return;
                const { url, key } = res[0];
                onUpload({ url, key });
            }}
            onUploadError={(error) => toast.error(error.message, { position: "bottom-right" })}
            appearance={{
                button: ({ ready, isUploading }) => {
                    let baseClasses = "bg-blue-600 text-white px-4 py-2 rounded";

                    if (isUploading) {
                        return baseClasses + " opacity-50 cursor-not-allowed pointer-events-none";
                    } else if (ready) {
                        return baseClasses + " hover:bg-blue-700";
                    } else {
                        return baseClasses + "opacity-50 cursor-not-allowed pointer-events-none";
                    }
                },
                container: "w-full flex justify-center",
            }}

        />
    );
}
