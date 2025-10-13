"use client";
import { useState, useEffect, useRef } from "react";
import Script from "next/script";

export function TurnstileWidget({
  onVerifyAction,
}: {
  onVerifyAction: (token: string) => void;
}) {
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);
  
  useEffect(() => {
    if (window.turnstile) {
      setScriptLoaded(true);
    }
  }, []);
  useEffect(() => {
    if (!scriptLoaded) return;
    const tc = window.turnstile;
    if (!tc?.render) return;

    // If we've already rendered once, reset it instead of re-rendering:
    if (widgetIdRef.current != null) {
      tc.reset(widgetIdRef.current);
      return;
    }

    // Otherwise, do the initial render:
    if (widgetRef.current) {
      widgetIdRef.current = tc.render(widgetRef.current, {
        sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY!,
        callback: onVerifyAction,
        size: "flexible",
      });
    }
  }, [scriptLoaded, onVerifyAction]);

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />
      <div ref={widgetRef} />
    </>
  );
}
