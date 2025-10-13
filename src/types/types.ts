//src\types\types.ts
import { Prisma } from "@prisma/client";
import { Flashcard } from "@prisma/client";
import type { Card as FsrsCard } from "ts-fsrs";

export type DeckWithCards = Prisma.DeckGetPayload<{
  include: { cards: true };
}>;

export type EditableCard = Pick<Flashcard, "id" | "front" | "back"> & {
  nextDue?: Date | null; // from CardProgress
};

export type DueCard = {
  id: string;
  front: string;
  back: string;
  fsrsState: FsrsCard;
  deck: { id: string; title: string };
};

export type DeckForDashboard = {
  id: string;
  title: string;
  totalAmount: number;
  dueAmount: number;
  newAmount: number;
  isSaved?: boolean;   // for Saved section
  lastStudiedAt?: Date; // for Recently Studied section
};

//for explore page
export type UnifiedCard = {
  id: string;
  title: string;
  description: string | null;
  type: "topic" | "deck";
  cardCount: number;
  deckCount?: number; // Only for topics
};

export type TopicForDashboard = {
  id: string;
  title: string;
  deckCount: number;
  cardCount: number;
  dueCount: number;
};