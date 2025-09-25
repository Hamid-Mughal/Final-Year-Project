export const statusUpdateTemplate = ({
  candidateName,
  jobTitle,
  status,
}) => {
  return {
    subject: `Update on your application for ${jobTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 24px; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="color: #1d4ed8;">Application Status Update</h2>
        <p>Hi ${candidateName ?? "there"},</p>
        <p>We wanted to let you know that the status of your application for the position of <strong>${jobTitle}</strong> has been updated to.</p>
        <div style="font-size: 24px; font-weight: bold; color: ${
          status === "Accepted"
            ? "#10b981"
            : status === "Rejected"
            ? "#ef4444"
            : "#f59e0b"
        };">${status}</div>
        <p>Please log in to your dashboard to view more details.</p>
        <p style="margin-top: 32px;">Thanks for applying,<br />The Hiring Team</p>
      </div>
    `,
  };
};
