//src\components\EmptyState.tsx
"use client";

import Link from "next/link";
import { ReactNode } from "react";

type CTA = {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
};

export default function EmptyState({
  icon,
  title,
  description,
  primaryCta,
  secondaryCta,
  variant
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  primaryCta?: CTA;
  secondaryCta?: CTA;
  variant?: "hero" | "card";
}) {
  const renderCTA = (cta: CTA, isPrimary: boolean = false) => {
    const baseClasses = `btn gap-2 ${
      cta.variant === "ghost" || (!isPrimary && !cta.variant)
        ? "btn-ghost"
        : "btn-primary"
    }`;

    // If href is provided, render as Link
    if (cta.href) {
      return (
        <Link href={cta.href} className={baseClasses}>
          {cta.label}
        </Link>
      );
    }

    // If onClick is provided, render as button
    if (cta.onClick) {
      return (
        <button onClick={cta.onClick} className={baseClasses}>
          {cta.label}
        </button>
      );
    }

    // Fallback: render as disabled button if neither href nor onClick
    return (
      <button disabled className={`${baseClasses} btn-disabled`}>
        {cta.label}
      </button>
    );
  };
  
  if (variant === "hero") return (
    <section className="container flex flex-col justify-center mx-auto">
      <div className="flex flex-col">
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body text-center">
            <div className="mx-auto mb-4">
              <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center">
                {icon}
              </div>
            </div>

            <h2 className="card-title text-2xl font-bold justify-center mb-2">
              {title}
            </h2>

            <p className="text-base-content opacity-70 mb-6">{description}</p>

            <div className="card-actions justify-center gap-2">
              {primaryCta && renderCTA(primaryCta, true)}
              {secondaryCta && renderCTA(secondaryCta, false)}
            </div>
          </div>
        </div>
      </div>
    </section>
  ); 

  return (
    <section className="container flex flex-col justify-center max-w-md py-16 mx-auto">
      <div className="flex flex-col mx-8">
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body text-center">
            <div className="mx-auto mb-4">
              <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center">
                {icon}
              </div>
            </div>

            <h2 className="card-title text-2xl font-bold justify-center mb-2">
              {title}
            </h2>

            <p className="text-base-content opacity-70 mb-6">{description}</p>

            <div className="card-actions justify-center gap-2">
              {primaryCta && renderCTA(primaryCta, true)}
              {secondaryCta && renderCTA(secondaryCta, false)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
