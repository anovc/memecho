//src\app\page.tsx

import LandingPage from "@/components/landing/LandingPage";
import { prisma } from "@/lib/prisma";
import Dashboard from "@/components/dashboard/Dashboard";
import { getServerSession } from "@/lib/auth/getServerSession";
import { DeckForDashboard, UnifiedCard } from "@/types/types";

export default async function HomePage() {
  // 1) Check for login
  const session = await getServerSession();

  if (!session || !session.user?.id) {
    const decks = await prisma.deck.findMany({
      where: { deletedAt: null, isPublic: true },
      select: {
        id: true,
        title: true,
        description: true,
        _count: { select: { cards: { where: { deletedAt: null } } } },
      },
      orderBy: { updatedAt: "desc" },
      take: 12,
    });

    const deckCards: UnifiedCard[] = decks.map((deck) => ({
      id: deck.id,
      title: deck.title,
      description: deck.description,
      type: "deck",
      cardCount: deck._count.cards,
    }));

    return <LandingPage decks={deckCards} />;
  }

  const userId = session.user.id;
  const now = new Date();

  // 1) Per-user due cards from CardProgress (group by deck in JS)
  const dueProgress = await prisma.cardProgress.findMany({
    where: {
      userId,
      nextDue: { lte: now },
      card: {
        deletedAt: null,
        deck: { deletedAt: null },
      },
    },
    select: {
      card: { select: { deckId: true } },
    },
  });

  const dueMap = dueProgress.reduce<Record<string, number>>((acc, p) => {
    const deckId = p.card.deckId;
    acc[deckId] = (acc[deckId] ?? 0) + 1;
    return acc;
  }, {});

  const unseen = await prisma.flashcard.findMany({
    where: {
      deletedAt: null,
      deck: { deletedAt: null },
      progress: { none: { userId } },
    },
    select: { deckId: true },
  });

  const newMap = unseen.reduce<Record<string, number>>((acc, c) => {
    acc[c.deckId] = (acc[c.deckId] ?? 0) + 1;
    return acc;
  }, {});

  // const topicsRaw = await prisma.topic.findMany({
  //   where: { ownerId: userId, deletedAt: null },
  //   select: {
  //     id: true,
  //     title: true,
  //     description: true,
  //     decks: {
  //       where: { deletedAt: null},
  //       select: { id: true, _count: { select: { cards: { where: { deletedAt: null }}}}}
  //     }
  //   },
  //   orderBy: { updatedAt: "desc"}
  // })

  // const topics: UnifiedCard[] = topicsRaw.map((t) => {
  //   const deckCount = t.decks.length
  //   const cardCount = t.decks.reduce((s, d) => s + d._count.cards, 0)
  //   return { id: t.id, title: t.title, description: t.description, type: "topic", deckCount, cardCount,  }
  // })

  // --- 2) YOUR DECKS (owned)
  const ownedRaw = await prisma.deck.findMany({
    where: { ownerId: userId, deletedAt: null },
    select: {
      id: true,
      title: true,
      _count: { select: { cards: { where: { deletedAt: null } } } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const owned: DeckForDashboard[] = ownedRaw.map((d) => ({
    id: d.id,
    title: d.title,
    totalAmount: d._count.cards,
    dueAmount: dueMap[d.id] ?? 0,
    newAmount: newMap[d.id] ?? 0,
  }));

  // --- 3) SAVED DECKS (bookmarked)
  const savedJoin = await prisma.savedDeck.findMany({
    where: { userId },
    select: {
      deck: {
        select: {
          id: true,
          title: true,
          deletedAt: true,
          _count: { select: { cards: { where: { deletedAt: null } } } },
        },
      },
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const saved: DeckForDashboard[] = savedJoin
    .filter((j) => j.deck && !j.deck.deletedAt)
    .map((j) => ({
      id: j.deck.id,
      title: j.deck.title,
      totalAmount: j.deck._count.cards,
      dueAmount: dueMap[j.deck.id] ?? 0,
      newAmount: newMap[j.deck.id] ?? 0,
      isSaved: true,
    }));

  // --- 4) RECENTLY STUDIED (distinct deckIds by last review time)
  // Efficient with raw SQL for DISTINCT ON by deck
  const recentRows: { deckId: string; last: Date }[] = await prisma.$queryRaw`
    SELECT d.id as "deckId", MAX(r."answeredAt") as "last"
    FROM "review" r
    JOIN "flashcard" f ON f.id = r."cardId" AND f."deletedAt" IS NULL
    JOIN "deck" d ON d.id = f."deckId" AND d."deletedAt" IS NULL
    WHERE r."userId" = ${userId}
    GROUP BY d.id
    ORDER BY MAX(r."answeredAt") DESC
    LIMIT 12
  `;

  const recentDeckIds = recentRows.map((r) => r.deckId);

  const recentDecksRaw = recentDeckIds.length
    ? await prisma.deck.findMany({
        where: { id: { in: recentDeckIds } },
        select: {
          id: true,
          title: true,
          _count: { select: { cards: { where: { deletedAt: null } } } },
        },
      })
    : [];

  const idToLast = Object.fromEntries(
    recentRows.map((r) => [r.deckId, r.last as Date])
  );

  const recent: DeckForDashboard[] = recentDecksRaw
    .map((d) => ({
      id: d.id,
      title: d.title,
      totalAmount: d._count.cards,
      dueAmount: dueMap[d.id] ?? 0,
      newAmount: newMap[d.id] ?? 0,
      lastStudiedAt: idToLast[d.id],
    }))
    // keep server order (by last reviewed desc)
    .sort(
      (a, b) =>
        (b.lastStudiedAt?.getTime() ?? 0) - (a.lastStudiedAt?.getTime() ?? 0)
    );

  // --- 5) Study Glance should include owned + saved (not "recent unsaved")
  const totalDueCards =
    owned.reduce((s, d) => s + d.dueAmount, 0) +
    saved.reduce((s, d) => s + d.dueAmount, 0);

  const totalNewCards =
    owned.reduce((s, d) => s + (d.newAmount ?? 0), 0) +
    saved.reduce((s, d) => s + (d.newAmount ?? 0), 0);

  return (
    <Dashboard
      owned={owned}
      saved={saved}
      recent={recent}
      totalDueCards={totalDueCards}
      totalNewCards={totalNewCards}
      // topics={topics}
    />
  );
}
