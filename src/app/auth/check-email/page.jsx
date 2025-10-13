// src/app/auth/check-email/page.jsx
import Link from "next/link";

export default function CheckEmailPage() {
    return (
      <div className="hero bg-base-200">
      <div className="hero-content flex-col">
        <div className="card w-full max-w-md bg-base-100 shadow-xl">
          <div className="card-body space-y-4 text-center">
            <h1 className="text-3xl font-bold text-primary">
              Check Your Email
            </h1>
            <p className="text-base text-base-content/70">
              We’ve sent you a magic link to your email address. 
            </p>
            <p className="text-base text-base-content/70">
              If you don't receive the email within a few minutes, try again or <Link href={'/support'} className="link">contact support</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
    );
  }
  