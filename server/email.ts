import nodemailer from "nodemailer";
import { storage } from "./storage";

export async function sendOtpEmail(email: string, otp: string, name?: string): Promise<void> {
  const smtpConfig = await storage.getSmtpSettings();

  if (!smtpConfig || !smtpConfig.enabled) {
    console.log(`[Email] SMTP not configured. OTP for ${email}: ${otp}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.secure,
    auth: {
      user: smtpConfig.username,
      pass: smtpConfig.password,
    },
  });

  await transporter.sendMail({
    from: `"${smtpConfig.fromName}" <${smtpConfig.fromEmail}>`,
    to: email,
    subject: "Your Digital Lottery OTP Code",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #dc2626;">Digital Lottery Verification</h2>
        <p>Hello ${name || "there"},</p>
        <p>Your one-time password (OTP) is:</p>
        <div style="background: #f4f4f8; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
          <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #7c3aed;">${otp}</span>
        </div>
        <p style="color: #666;">This code expires in 10 minutes. Do not share it with anyone.</p>
        <p style="color: #999; font-size: 12px; margin-top: 32px;">Digital Lottery - Decentralized Lottery Platform</p>
      </div>
    `,
  });
}
