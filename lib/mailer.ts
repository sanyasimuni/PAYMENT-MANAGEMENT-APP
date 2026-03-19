import nodemailer from "nodemailer";

type SmtpConfig = {
  host: string;
  port: number;
  user?: string;
  pass?: string;
  from: string;
};

function getSmtpConfig(): SmtpConfig | null {
  const host = process.env.SMTP_HOST;
  const portRaw = process.env.SMTP_PORT ?? "587";
  const from = process.env.SMTP_FROM;

  if (!host || !from) return null;

  const port = Number(portRaw);
  if (!Number.isFinite(port) || port <= 0) return null;

  const user = process.env.SMTP_USER || undefined;
  const pass = process.env.SMTP_PASS || undefined;

  return { host, port, user, pass, from };
}

export async function sendPasswordResetEmail(params: { to: string; resetUrl: string }) {
  const config = getSmtpConfig();
  if (!config) return { sent: false as const };

  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: config.user && config.pass ? { user: config.user, pass: config.pass } : undefined
  });

  const subject = "Reset your password";
  const text = `Reset your password using this link:\n\n${params.resetUrl}\n\nIf you didn't request this, you can ignore this email.`;
  const html = `
    <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial; line-height:1.5">
      <h2 style="margin:0 0 12px">Reset your password</h2>
      <p style="margin:0 0 16px">Click the button below to reset your password.</p>
      <p style="margin:0 0 18px">
        <a href="${params.resetUrl}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:600">
          Reset Password
        </a>
      </p>
      <p style="margin:0 0 8px;color:#334155">Or copy and paste this URL into your browser:</p>
      <p style="margin:0;color:#2563eb;word-break:break-all">${params.resetUrl}</p>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:18px 0" />
      <p style="margin:0;color:#64748b;font-size:12px">If you didn't request this, you can ignore this email.</p>
    </div>
  `;

  await transport.sendMail({
    from: config.from,
    to: params.to,
    subject,
    text,
    html
  });

  return { sent: true as const };
}

export async function sendOtpEmail(params: { to: string; otp: string; expiresMinutes: number }) {
  const config = getSmtpConfig();
  if (!config) return { sent: false as const };

  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: config.user && config.pass ? { user: config.user, pass: config.pass } : undefined
  });

  const subject = "Your login code";
  const text = `Your one-time code is ${params.otp}. It expires in ${params.expiresMinutes} minutes.`;
  const html = `
    <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial; line-height:1.5">
      <h2 style="margin:0 0 12px">Your one-time code</h2>
      <p style="margin:0 0 14px;color:#334155">Use this code to continue:</p>
      <p style="margin:0 0 18px;font-size:26px;letter-spacing:2px;font-weight:700;color:#0f172a">${params.otp}</p>
      <p style="margin:0;color:#64748b;font-size:12px">This code expires in ${params.expiresMinutes} minutes.</p>
    </div>
  `;

  await transport.sendMail({
    from: config.from,
    to: params.to,
    subject,
    text,
    html
  });

  return { sent: true as const };
}
export async function sendTransactionEmail(params: { to: string; amount: number; type: string; recipient: string; txnId: string }) {
  const config = getSmtpConfig();
  if (!config) return { sent: false as const };

  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: config.user && config.pass ? { user: config.user, pass: config.pass } : undefined
  });

  const subject = `Transaction Successful: ₹${params.amount}`;
  const text = `Your ${params.type} transfer of ₹${params.amount} to ${params.recipient} was successful. Transaction ID: ${params.txnId}`;
  const html = `
    <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial; line-height:1.5; color: #1e293b;">
      <div style="background: #2563eb; padding: 24px; border-radius: 16px 16px 0 0; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Payment Successful</h1>
      </div>
      <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 16px 16px; background: #ffffff;">
        <div style="text-align: center; margin-bottom: 24px;">
          <span style="font-size: 32px; font-weight: 700;">₹${params.amount}</span>
          <p style="color: #64748b; margin: 4px 0 0;">Transfered to ${params.recipient}</p>
        </div>
        <div style="background: #f8fafc; padding: 16px; border-radius: 12px; margin-bottom: 24px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Method</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 600;">${params.type}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Transaction ID</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 600; font-family: monospace;">${params.txnId}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Status</td>
              <td style="padding: 8px 0; text-align: right; color: #16a34a; font-weight: 600;">Completed</td>
            </tr>
          </table>
        </div>
        <p style="margin: 0; color: #64748b; font-size: 14px; text-align: center;">Thank you for using UNITRAPAY!</p>
      </div>
    </div>
  `;

  await transport.sendMail({
    from: config.from,
    to: params.to,
    subject,
    text,
    html
  });

  return { sent: true as const };
}
export async function sendContactQueryEmail(params: { name: string; email: string; message: string }) {
  const config = getSmtpConfig();
  if (!config) return { sent: false as const };

  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: config.user && config.pass ? { user: config.user, pass: config.pass } : undefined
  });

  const subject = `New Contact Query from ${params.name}`;
  const text = `Name: ${params.name}\nEmail: ${params.email}\n\nMessage:\n${params.message}`;
  const html = `
    <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial; line-height:1.5; color: #1e293b;">
      <div style="background: #0f172a; padding: 24px; border-radius: 16px 16px 0 0;">
        <h1 style="color: #ffffff; margin: 0; font-size: 20px;">New Contact Query</h1>
      </div>
      <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 16px 16px; background: #ffffff;">
        <div style="margin-bottom: 20px;">
          <strong style="color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">From</strong>
          <p style="margin: 4px 0 0; font-size: 16px; font-weight: 600;">${params.name} &lt;${params.email}&gt;</p>
        </div>
        <div style="margin-bottom: 24px;">
          <strong style="color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Message</strong>
          <p style="margin: 8px 0 0; white-space: pre-wrap; background: #f8fafc; padding: 16px; border-radius: 12px; font-size: 15px; color: #334155;">${params.message}</p>
        </div>
        <hr style="border:none; border-top:1px solid #e2e8f0; margin: 24px 0;" />
        <p style="margin: 0; color: #64748b; font-size: 12px; text-align: center;">Sent via UNITRAPAY Contact Form</p>
      </div>
    </div>
  `;

  await transport.sendMail({
    from: config.from,
    to: config.from, // Send it to the site owner/admin
    replyTo: params.email,
    subject,
    text,
    html
  });

  return { sent: true as const };
}
