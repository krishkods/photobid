import nodemailer, { type Transporter } from "nodemailer";

interface SendPasswordResetEmailOptions {
  toEmail: string;
  resetUrl: string;
  userName?: string;
}

function getMailConfig() {
  const host = process.env.BREVO_SMTP_HOST || "smtp-relay.brevo.com";
  const port = Number(process.env.BREVO_SMTP_PORT) || 587;
  const user = process.env.BREVO_SMTP_USER;
  const pass = process.env.BREVO_SMTP_PASSWORD;
  const fromEmail = process.env.MAIL_FROM_EMAIL || "noreply@photobid.space";
  const fromName = process.env.MAIL_FROM_NAME || "PhotoBid";

  return { host, port, user, pass, fromEmail, fromName };
}

let transporter: Transporter | null = null;

function getTransporter() {
  const { host, port, user, pass } = getMailConfig();

  if (!user || !pass) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });
  }

  return transporter;
}

export async function sendPasswordResetEmail({
  toEmail,
  resetUrl,
  userName,
}: SendPasswordResetEmailOptions): Promise<{ success: boolean; simulated?: boolean }> {
  const mailTransporter = getTransporter();
  const { fromEmail, fromName } = getMailConfig();

  if (!mailTransporter) {
    // In local dev/testing without Brevo credentials, simulate delivery gracefully
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[email] SMTP credentials not set. Simulated password reset email for ${toEmail}.`);
      return { success: true, simulated: true };
    }
    throw new Error("Email service is currently unavailable. Please configure BREVO_SMTP credentials.");
  }

  const greeting = userName ? `Hello ${userName},` : "Hello,";

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your PhotoBid Password</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #fafafa; margin: 0; padding: 0; color: #18181b; }
    .container { max-width: 560px; margin: 40px auto; background: #ffffff; border-radius: 24px; padding: 40px; border: 1px solid #e4e4e7; }
    .logo { font-size: 24px; font-weight: 900; letter-spacing: -0.05em; color: #18181b; text-decoration: none; }
    .logo-accent { color: #d946ef; }
    h1 { font-size: 22px; font-weight: 800; letter-spacing: -0.03em; margin-top: 28px; margin-bottom: 12px; color: #09090b; }
    p { font-size: 15px; line-height: 24px; color: #52525b; margin: 16px 0; }
    .btn-container { margin: 32px 0; }
    .btn { display: inline-block; background-color: #09090b; color: #ffffff !important; font-weight: 700; font-size: 14px; text-decoration: none; padding: 14px 28px; border-radius: 9999px; }
    .expiry { font-size: 13px; color: #71717a; background-color: #f4f4f5; padding: 12px 16px; border-radius: 12px; margin: 24px 0; }
    .fallback { font-size: 12px; color: #a1a1aa; word-break: break-all; margin-top: 24px; }
    .footer { font-size: 12px; color: #a1a1aa; border-top: 1px solid #f4f4f5; margin-top: 32px; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://photobid.space"}" class="logo">photobid<span class="logo-accent">.space</span></a>
    <h1>Password Reset Request</h1>
    <p>${greeting}</p>
    <p>We received a request to reset the password for your PhotoBid account. Click the button below to choose a new password.</p>
    <div class="btn-container">
      <a href="${resetUrl}" class="btn" target="_blank" rel="noopener noreferrer">Reset Password &rarr;</a>
    </div>
    <div class="expiry">
      <strong>Note:</strong> This link will expire in 20 minutes and can only be used once.
    </div>
    <p>If you did not request this password reset, you can safely ignore this email. Your password will remain unchanged.</p>
    <div class="fallback">
      If the button above does not work, copy and paste this link into your browser:<br>
      <a href="${resetUrl}" style="color: #7c3aed;">${resetUrl}</a>
    </div>
    <div class="footer">
      &copy; ${new Date().getFullYear()} photobid.space. All rights reserved.
    </div>
  </div>
</body>
</html>
  `.trim();

  const textContent = `
PhotoBid - Password Reset Request

${greeting}

We received a request to reset the password for your PhotoBid account.

To reset your password, visit the following link:
${resetUrl}

This link will expire in 20 minutes and can only be used once.

If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.
  `.trim();

  await mailTransporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: toEmail,
    subject: "Reset your PhotoBid password",
    text: textContent,
    html: htmlContent,
  });

  return { success: true };
}
