// src/lib/auth.ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { emailOTP, admin as adminPlugin } from "better-auth/plugins";
import nodemailer from "nodemailer";
import { prisma } from "./prisma";

// configure your SMTP transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT) || 587,
  secure: process.env.EMAIL_SERVER_PORT === "465",
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql", // or "mysql", "postgresql", ...etc
  }),
  emailAndPassword: {
    enabled: false,
  },
  socialProviders: {
    google: {
      clientId: process.env.AUTH_GOOGLE_ID as string,
      clientSecret: process.env.AUTH_GOOGLE_SECRET as string,
      allowDangerousEmailAccountLinking: true,
    },
  },
  plugins: [
    emailOTP({
      async sendVerificationOTP({ email, otp }) {
        // you can customize subject/body based on `type`

        const appName = "MemEcho";
        const expiryMinutes = 5;

        // build the HTML version
        const html = `
      <div style="
        font-family: 'Helvetica Neue', Arial, sans-serif;
        color: #333;
        max-width: 600px;
        margin: auto;
        padding: 20px;
      ">

        <h2 style="text-align: center; color: #1f2937;">Your one-time login code</h2>

        <p style="font-size: 16px; line-height: 1.5;">
          Hi there,
        </p>
        <p style="font-size: 16px; line-height: 1.5;">
          Use the code below to sign in to <strong>${appName}</strong>. This code will expire in <strong>${expiryMinutes} minutes</strong>.
        </p>

        <div style="
          text-align: center;
          margin: 30px 0;
        ">
          <span style="
            display: inline-block;
            font-size: 32px;
            letter-spacing: 8px;
            padding: 10px 20px;
            background: #f3f4f6;
            border-radius: 8px;
            font-family: 'Courier New', monospace;
          ">${otp}</span>
        </div>

        <p style="font-size: 14px; color: #555; line-height: 1.5;">
          Didn’t request this? You can safely ignore this email. If you’re having trouble, just reply to this email.
        </p>

      </div>
    `;

        // build the plain‐text fallback
        const text = `
${appName} — Your one-time login code

Hi there,

Use this code to sign in: ${otp}

This code expires in ${expiryMinutes} minutes.

If you didn’t request this, just ignore this email.

Need help? Just reply to this email.
`;

        await transporter.sendMail({
          from: `OctaWOW <${process.env.EMAIL_FROM}>`,
          to: email,
          subject: `Your one-time login code: ${otp}`,
          text,
          html,
        });
      },
      // optional overrides:
      // otpLength: 6,
      // expiresIn: 300,
      // allowedAttempts: 5,
      // disableSignUp: false,
    }),
    adminPlugin(),
  ],
trustedOrigins: ["https://localhost:3000"],
});
