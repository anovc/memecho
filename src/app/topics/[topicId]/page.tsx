//src\app\topics\[topicId]\page.tsx
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { DeckTable } from "@/components/dashboard/DeckTable";
import EmptyState from "@/components/EmptyState";
import { DeckForDashboard } from "@/types/types";
import { getServerSession } from "@/lib/auth/getServerSession";

export type TopicWithDecks = Prisma.TopicGetPayload<{
  include: { decks: true };
}>;

export default async function TopicPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = await params;

  if (!topicId) return <p>Provide some id</p>;
  
  const session = await getServerSession();
  const userId = session?.user?.id ?? null;
  const now = new Date();
  
  const topic = await prisma.topic.findUnique({
    where: { id: topicId, deletedAt: null },
    select: {
      id: true,
      title: true,
      decks: {
        where: { deletedAt: null },
        select: { 
          id: true,
          title: true,
          _count: { select: { cards: { where: { deletedAt: null }}}}
        },
        orderBy: { updatedAt: "desc"}
      }
    }
  });

  if (!topic) return <p>Topic with {topicId} not found</p>;
  
  const deckIds = topic.decks.map((d) => d.id);

  // Build per-user due map for just these decks (only if logged in)
  let dueMap: Record<string, number> = {};
  let newMap: Record<string, number> = {};
  
  if (userId && deckIds.length > 0) {
    const dueProgress = await prisma.cardProgress.findMany({
      where: {
        userId,
        nextDue: { lte: now },
        card: { deletedAt: null, deckId: { in: deckIds }, deck: { deletedAt: null } },
      },
      select: { card: { select: { deckId: true } } },
    });

    dueMap = dueProgress.reduce<Record<string, number>>((acc, p) => {
      const deckId = p.card.deckId;
      acc[deckId] = (acc[deckId] ?? 0) + 1;
      return acc;
    }, {});
    
    // New counts (cards with no CardProgress for this user)
    const unseen = await prisma.flashcard.findMany({
      where: {
        deletedAt: null,
        deckId: { in: deckIds },
        deck: { deletedAt: null },
        progress: { none: { userId } },
      },
      select: { deckId: true },
    });

    newMap = unseen.reduce<Record<string, number>>((acc, c) => {
      acc[c.deckId] = (acc[c.deckId] ?? 0) + 1;
      return acc;
    }, {});
  }
  
  const decks: DeckForDashboard[] = topic.decks.map((d) => ({
    id: d.id,
    title: d.title,
    totalAmount: d._count.cards,
    dueAmount: dueMap[d.id] ?? 0,
    newAmount: newMap[d.id] ?? 0,
  }));

  return (
    <div className="card bg-base-100 shadow-lg mt-8 overflow-visible">
      <div className="card-body overflow-visible">
        <div className="flex items-center justify-between mb-6 gap-4">
          <h2 className="text-xl font-semibold">Decks in {topic.title}</h2>
          <div className="flex gap-3" />
            
        </div>

        {decks.length === 0 ? (
          <EmptyState
            icon={<span className="text-2xl">🗂️</span>}
            title="Create your first deck"
            description="Start building your knowledge now."
            primaryCta={{
              href: "/topics/new",
              label: "Create deck",
            }}
          />
        ) : (
          <DeckTable decks={decks} />
        )}
      </div>
    </div>
  );
}
