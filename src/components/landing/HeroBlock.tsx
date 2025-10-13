//src\components\landing\HeroBlock.tsx
import Link from "next/link";

export default function HeroBlock() {
  return (
    <section className="hero h-[60vh] flex flex-col justify-center mx-auto">
      <div className="hero-content flex-col text-center max-w-4xl">
        <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl leading-none font-bold text-primary">
          Remember <span className="text-secondary">Anything</span>
        </h1>

        <p className="text-lg md:text-xl lg:text-2xl text-base-content/70 md:mb-8">
          with spaced repetition
        </p>

        <Link href="/auth/login" className="btn btn-lg btn-primary px-8 py-3 mt-6 mb-2 hover:shadow-xl">
          TRY FREE
        </Link>
                  
        <p className="text-xs tracking-wide text-base-content/80">
          NO CREDIT CARD REQUIRED
        </p>
      </div>
    </section>
  );
}
