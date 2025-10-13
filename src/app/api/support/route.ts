// src/app/api/support/route.ts
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

// Configure nodemailer with your email service credentials
// For production, use environment variables for these values
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT) || 587,
  secure: process.env.EMAIL_SERVER_PORT === "465",
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

// Admin email to receive support requests
const ADMIN_EMAIL = process.env.EMAIL_FROM;

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

export async function POST(request: Request) {
  try {
    // Get authenticated user session
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // disabled so not logged in users can send requests
    // if (!session) {
    //   return NextResponse.json(
    //     { message: "You must be logged in to submit a support request" },
    //     { status: 401 }
    //   );
    // }
    let userId: string;
    let userName: string;

    if (!session) {
      userId = "Not available";
      userName = "Not available";
    } else {
      userId = session.user?.id ?? "Not available";
      userName = session.user?.name ?? "Not available";
    }

    // Parse request body
    const { email, subject, message } = await request.json();

    // Basic validation
    if (!email || !subject || !message) {
      return NextResponse.json(
        { message: "Email, subject, and message are required" },
        { status: 400 }
      );
    }

    // Send email to admin
    await transporter.sendMail({
      from: `"Support System" <${process.env.EMAIL_FROM}>`,
      to: ADMIN_EMAIL,
      replyTo: email,
      subject: `Support Request: ${subject}`,
      text: `
Support request from: ${email}
User ID: ${userId}
User Name: ${userName}

Subject: ${subject}

Message:
${message}
      `,
      html: `
<h2>New Support Request</h2>
<p><strong>From:</strong> ${escapeHtml(email)}</p>
<p><strong>User ID:</strong> ${escapeHtml(userId)}</p>
<p><strong>User Name:</strong> ${escapeHtml(userName)}</p>
<p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
<h3>Message:</h3>
<p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
      `,
    });

    return NextResponse.json({
      message: "Support request submitted successfully",
    });
  } catch (error) {
    console.error("Error processing support request:", error);
    return NextResponse.json(
      { message: "Failed to process support request" },
      { status: 500 }
    );
  }
}
