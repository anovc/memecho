"use client";

import HeroBlock from "./HeroBlock";
import HowItWorksBlock from "./HowItWorksBlock";
import ExploreHeroBlock from "../explore/ExploreHeroBlock";
import UnifiedCardsGrid from "../explore/UnifiedCardsGrid";
import Footer from "../Footer";
import Section from "../Section";
import { UnifiedCard } from "@/types/types";

export default function LandingPage({
  // topics,
  decks,
}: {
  // topics: Topic[];
  decks: UnifiedCard[];
}) {
  return (
    <>
      <HeroBlock />
      <Section style="bg-base-100 py-16">
        <HowItWorksBlock />
      </Section>

      <Section style="bg-base-100 py-16">
        <ExploreHeroBlock />
        <UnifiedCardsGrid cards={decks} />
      </Section>

      <Section style="bg-base-300 border-t-1 border-gray-300">
        <Footer />
      </Section>
    </>
  );
}
