//src\app\topics\page.tsx

"use server";

import { prisma } from "@/lib/prisma";
import CardsGrid from "@/components/CardsGrid";

export default async function TopicsPage() {
  const topics = await prisma.topic.findMany({ where: { deletedAt: null }});

  return (
    <section className="py-12 px-4 mb-6 ">
      <div className="container mx-auto max-w-4xl text-center mb-16">
        <h2 className="text-2xl md:text-3xl font-bold text-base-content mb-10">
          Your Topics
        </h2>
        <CardsGrid cards={topics} hrefPrefix="topic" />
      </div>
    </section>
  );
}
