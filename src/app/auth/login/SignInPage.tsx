// src\app\auth\login\SignInPage.tsx

"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
// import { GoogleSignInButton } from "./GoogleSignInButton";
import { EmailSignInForm } from "./EmailSignInForm";
import { OtpVerificationForm } from "./OtpVerificationForm";
import { toast } from "react-hot-toast";

export default function SignInPage() {
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [turnstileToken, setToken] = useState("");
  const [isPending, start] = useTransition();
  const router = useRouter();

  async function verifyCaptcha(token: string) {
    const res = await fetch("/api/turnstile-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const { success } = await res.json();
    return success as boolean;
  }

  const sendOtp = async (emailValue: string) => {
    if (!turnstileToken) {
      toast.error("Please complete the CAPTCHA first.");
      return;
    }
    if (!(await verifyCaptcha(turnstileToken))) {
      toast.error("CAPTCHA failed; please try again.");
      return;
    }
    start(async () => {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: emailValue,
        type: "sign-in",
      });
      if (error)
        toast.error(
          error.message ?? "Something went wrong. Please, try again."
        );
      else {
        setEmail(emailValue);
        setStep("otp");
      }
    });
  };

  const verifyOtpAndSignIn = async (code: string) => {
  start(async () => {
    const { error } = await authClient.signIn.emailOtp({ email, otp: code });

    if (error) {
      const msg = error.message?.toLowerCase() ?? "";

      if (msg.includes("expired")) {
        // nicer message & go back
        toast.error("Your code has expired. Please request a new one.");
        setStep("email");
        // don't clear `email`, so it stays in state
      } else {
        toast.error(error.message ?? "Something went wrong. Please try again.");
      }
    } else {
      router.push("/");
      router.refresh();
    }
  });
};  

  const goBackToEmail = () => {
    setStep("email");
    setEmail("");
  };

  return (
    <div className="flex items-center justify-center px-4 py-8">
      <div className="card w-full max-w-md bg-base-100 shadow-2xl border border-base-300">
        <div className="card-body p-8">
          {/* Header */}
          <div className="mb-6">
            <h2 className="font-bold text-center text-base-content whitespace-nowrap text-lg sm:text-2xl">
              {step === 'email' ? 'Sign Up / Log in' : 'Enter the code from email'}
            </h2>
          </div>

          {step === 'email' && (
            <div className="space-y-6">
              {/* <GoogleSignInButton disabled={isPending} />
              
              <div className="divider text-sm text-base-content/60">
                Or continue with email
              </div> */}
              
              <EmailSignInForm
                isPending={isPending}
                onSubmitAction={sendOtp}
                onTokenAction={setToken}
              />
            </div>
          )}

          {step === 'otp' && (
            <div className="space-y-4">
              <OtpVerificationForm
                email={email}
                isPending={isPending}
                onSubmitAction={verifyOtpAndSignIn}
              />
              <button
                onClick={goBackToEmail}
                className="btn btn-ghost w-full"
                disabled={isPending}
              >
                Back
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
