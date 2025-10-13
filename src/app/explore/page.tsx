// src/app/explore/page.tsx
import { prisma } from "@/lib/prisma";
import ExploreHeroBlock from "@/components/explore/ExploreHeroBlock";
import UnifiedCardsGrid from "@/components/explore/UnifiedCardsGrid";
import { UnifiedCard } from "@/types/types";
import { getServerSession } from "@/lib/auth/getServerSession";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q: string }>;
}) {
  const session = await getServerSession();
  const userId = session?.user?.id ?? null;
  
  const sp = await searchParams;
  const query = (sp.q ?? "").trim();

  const decks = await prisma.deck.findMany({
    where: {
      deletedAt: null,
      isPublic: true,
      ...(query && {
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ],
      }),
    },
    include: {
      _count: {
        select: { cards: true },
      },
    },
  });

  // const topics = await prisma.topic.findMany({
  //   where: {
  //     deletedAt: null,
  //     isPublic: true,
  //     ...(query && {
  //       OR: [
  //         { title: { contains: query, mode: "insensitive" } },
  //         { description: { contains: query, mode: "insensitive" } },
  //       ],
  //     }),
  //   },
  //   include: {
  //     decks: {
  //       include: {
  //         _count: {
  //           select: { cards: true },
  //         },
  //       },
  //     },
  //   },
  // });
  
  // Which decks are already saved by this user?
  const savedDeckIds: string[] = userId
    ? (
        await prisma.savedDeck.findMany({
          where: { userId },
          select: { deckId: true },
        })
      ).map((r) => r.deckId)
    : [];

  
  const cards: UnifiedCard[] = [
  //   ...topics.map((topic) => ({
  //   id: topic.id,
  //   title: topic.title,
  //   description: topic.description,
  //   type: "topic" as const,
  //   cardCount: topic.decks.reduce((sum, deck) => sum + deck._count.cards, 0),
  //   deckCount: topic.decks.length,
  // })),
  ...decks.map((deck) => ({
    id: deck.id,
    title: deck.title,
    description: deck.description,
    type: "deck" as const,
    cardCount: deck._count.cards,
  }))
  ]
  

  return (
    <div>
      <ExploreHeroBlock />
      <UnifiedCardsGrid cards={cards} initialSavedDeckIds={savedDeckIds} isLoggedIn={!!userId} />
    </div>
  );
}