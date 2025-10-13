// src/components/OtpVerificationForm.tsx

'use client';
import { FormEvent, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface OtpVerificationFormProps {
  email: string;
  isPending: boolean;
  onSubmitAction: (otp: string) => void;
}

export function OtpVerificationForm({ email, isPending, onSubmitAction }: OtpVerificationFormProps) {
  const [code, setCode] = useState('');

  const handle = (e: FormEvent) => {
    e.preventDefault();
    onSubmitAction(code);
  };

  const isCodeComplete = code.length === 6;

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(value);
  };

  return (
    <div className="space-y-6">
      {/* Instruction text */}
      <div className="text-center space-y-2">
        <p className="text-base-content/80">
          We&apos;ve sent a login code to
        </p>
        <p className="font-semibold text-primary break-all">{email}</p>
      </div>

      <form className="space-y-6" onSubmit={handle}>
        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium">Enter the 6-digit code from your email</span>
          </label>
          <input
            type="text"
            placeholder=""
            value={code}
            onChange={handleCodeChange}
            disabled={isPending}
            required
            maxLength={6}
            className="input input-bordered w-full h-12 text-center text-2xl tracking-widest font-mono focus:input-primary transition-all duration-200"
            autoComplete="one-time-code"
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary w-full h-12 text-base font-medium shadow-lg hover:shadow-xl transition-all duration-200"
          disabled={isPending || !isCodeComplete}
        >
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying login code...
            </span>
          ) : (
            'Sign In'
          )}
        </button>
      </form>
    </div>
  );
}