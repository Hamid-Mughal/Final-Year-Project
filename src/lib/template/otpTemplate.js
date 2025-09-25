export const otpTemplate = (otp, userName) => {
  return {
    subject: "Reset Your Password - OTP Verification",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 24px; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="color: #1d4ed8;">Reset Your Password</h2>
        <p>Hi ${userName ?? "there"},</p>
        <p>We received a request to reset your password. Use the OTP below:</p>
        <div style="font-size: 24px; font-weight: bold; color: #10b981;">${otp}</div>
        <p>This code will expire in 10 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
        <p style="margin-top: 32px;">Thanks,<br />The GetRemotely Team</p>
      </div>
    `,
  };
};
