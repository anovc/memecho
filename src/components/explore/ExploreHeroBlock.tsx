"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function ExploreHeroBlock( { defaultQuery = "" } : { defaultQuery?: string}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(defaultQuery);

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const newSearchParams = new URLSearchParams(searchParams.toString());
    if (query.trim()) {
      newSearchParams.set("q", query.trim());
    } else newSearchParams.delete("q");
    router.push(`/explore?${newSearchParams.toString()}`);
  }

  return (
    <div className="text-center">
      <div className="flex flex-col gap-2 max-w-4xl my-5">
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold">
          Explore Decks
        </h1>
        <p className="text-base-content/80">from the community</p>
      </div>

      <form onSubmit={onSubmit} className="flex justify-center join w-full">
        <label className="input join-item">
          <svg
            className="h-[1em] opacity-50"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
          >
            <g
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeWidth="2.5"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.3-4.3"></path>
            </g>
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="search"
            placeholder="Search topics, decks, or content…"
          />
        </label>
        <button type="submit" className="btn join-item">
          Search
        </button>
      </form>
    </div>
  );
}
