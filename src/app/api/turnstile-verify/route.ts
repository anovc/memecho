// src/app/api/turnstile-verify/route.ts
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { token } = await request.json();

  const secret = process.env.TURNSTILE_SECRET;
  if (!secret) {
    throw new Error("TURNSTILE_SECRET is not defined");
  }
  const params = new URLSearchParams({
    secret,
    response: token,
    remoteip: request.headers.get("x-forwarded-for") || "",
  });

  const verifyRes = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    }
  );

  const data = await verifyRes.json();
  if (!data.success) {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
