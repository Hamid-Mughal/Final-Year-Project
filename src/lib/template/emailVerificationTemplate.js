export const sendVerificationEmail = (url) => {
    return {
        subject: "Verify your email - GetRemotely",
        html: `
        <div style="font-family:Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #eee;border-radius:12px">
        <h2 style="margin:0 0 16px">Verify your email</h2>
      <p style="margin:0 0 16px">Thanks for signing up for <strong>GetRemotely</strong>. Click the button below to verify your email.</p>
      <p style="margin:24px 0">
        <a href="${url}" style="display:inline-block;padding:12px 18px;border-radius:10px;text-decoration:none;background:#0a66c2;color:#fff">Verify Email</a>
      </p>
      <p style="margin:16px 0;color:#555">Or paste this link into your browser:</p>
      <p style="word-break:break-all;color:#555">${url}</p>
      <p style="margin-top:24px;color:#777;font-size:12px">This link expires in 1 hour.</p>
      </div>
      `
    }
}