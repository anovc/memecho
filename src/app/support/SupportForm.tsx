// src/app/support/SupportForm.tsx
"use client";

// tell TS about `window.turnstile`
declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          size?: "normal" | "compact" | "invisible" | "flexible";
        }
      ) => number;
      reset: (widgetId: number) => void;
    };
  }
}

import React, { useState, useRef, useEffect } from "react";
import { Send, CheckCircle, AlertCircle } from "lucide-react";
import Script from "next/script";

interface SupportFormProps {
  userEmail: string;
}

export default function SupportForm({ userEmail }: SupportFormProps) {
  const [email, setEmail] = useState(userEmail);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  // Turnstile state
  const [turnstileToken, setTurnstileToken] = useState("");
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);

  // Once the CF script is loaded, render the widget (only once)
  useEffect(() => {
    if (
      !scriptLoaded ||
      widgetIdRef.current ||
      typeof window === "undefined" ||
      !window.turnstile
    )
      return;
    widgetIdRef.current = window.turnstile.render(widgetRef.current!, {
      sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY!,
      callback: (token: string) => setTurnstileToken(token),
      size: "flexible",
    });
  }, [scriptLoaded]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus("idle");
    setErrorMessage("");

    try {
      // 1) Verify Turnstile
      const verifyResp = await fetch("/api/turnstile-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: turnstileToken }),
      });
      const { success } = await verifyResp.json();
      if (!success) {
        alert("CAPTCHA verification failed — please try again.");
        setIsSubmitting(false);
        return;
      }

      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, subject, message }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to submit support request");
      }
      setSubmitStatus("success");
      setEmail(userEmail);
      setSubject("");
      setMessage("");
    } catch (err) {
      console.error(err);
      setSubmitStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "An unknown error occurred"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitStatus === "success") {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <div className="bg-success/10 p-4 rounded-full mb-4">
          <CheckCircle className="text-success" size={48} />
        </div>
        <h2 className="text-2xl font-bold mb-2">Thank You!</h2>
        <p className="text-base-content/70 max-w-md">
          {"We've received your support request and will get back to you soon."}
        </p>
        <button
          className="btn btn-primary mt-6"
          onClick={() => setSubmitStatus("idle")}
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Load the Turnstile script */}
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        async
        defer
        onLoad={() => setScriptLoaded(true)}
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <h2 className="text-xl font-semibold">How can we help you?</h2>

        {submitStatus === "error" && (
          <div className="alert alert-error flex items-center space-x-2">
            <AlertCircle size={20} />
            <span>
              {errorMessage ||
                "Failed to submit your request. Please try again."}
            </span>
          </div>
        )}

        <div className="form-control">
          <label htmlFor="support-email" className="label">
            <span className="label-text">Email</span>
          </label>
          <input
            id="support-email"
            name="email"
            type="email"
            className="input input-bordered w-full"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-control">
          <label htmlFor="support-subject" className="label">
            <span className="label-text">Subject</span>
          </label>
          <input
            id="support-subject"
            name="subject"
            type="text"
            className="input input-bordered w-full"
            placeholder="What is your issue about?"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
        </div>

        <div className="form-control">
          <label htmlFor="support-message" className="label">
            <span className="label-text">Message</span>
          </label>
          <textarea
            id="support-message"
            name="message"
            className="textarea textarea-bordered w-full h-32"
            placeholder="Please describe your issue in detail..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </div>
        
        {/* Turnstile widget */}
        <div ref={widgetRef} className="mt-2"></div>

        <div className="form-control">
          <button
            type="submit"
            className={`btn btn-primary ${isSubmitting ? "loading" : ""}`}
            disabled={isSubmitting}
          >
            {!isSubmitting && <Send size={18} className="mr-2" />}
            {isSubmitting ? "Submitting..." : "Submit Request"}
          </button>
        </div>
      </form>
    </>
  );
}
