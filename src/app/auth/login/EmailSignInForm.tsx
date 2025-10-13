// src/components/EmailSignInForm.tsx

"use client";
import { FormEvent, useState } from "react";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import { Loader2, Mail } from "lucide-react";

interface EmailSignInFormProps {
  isPending: boolean;
  onSubmitAction: (email: string) => void;
  onTokenAction: (token: string) => void;
}

export function EmailSignInForm({
  isPending,
  onSubmitAction,
  onTokenAction,
}: EmailSignInFormProps) {
  const [emailValue, setEmailValue] = useState("");

  const handle = (e: FormEvent) => {
    e.preventDefault();
    onSubmitAction(emailValue);
  };

  return (
    <form className="space-y-4" onSubmit={handle}>
      <div className="form-control">
        <label className="label">
          <span className="label-text font-medium">Email address</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail className="h-5 w-5 text-base-content/40" />
          </div>
          <input
            type="email"
            name="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            inputMode="email"
            placeholder="Enter your email"
            disabled={isPending}
            required
            value={emailValue}
            onChange={(e) => setEmailValue(e.target.value)}
            className="input input-bordered w-full pl-2 h-12 focus:input-primary transition-all duration-200"
          />
        </div>
      </div>

      <div className="form-control overflow-x-auto">
        <div className="transform scale-90 sm:scale-100 origin-top-left">
          <TurnstileWidget onVerifyAction={onTokenAction} />
        </div>
      </div>

      <button
        type="submit"
        className="btn btn-primary w-full h-12 text-base font-medium shadow-lg hover:shadow-xl transition-all duration-200"
        disabled={isPending}
      >
        {isPending ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending login code...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <Mail className="h-4 w-4" />
            Continue with Email
          </span>
        )}
      </button>
    </form>
  );
}
