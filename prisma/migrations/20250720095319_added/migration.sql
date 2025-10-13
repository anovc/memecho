-- AlterTable
ALTER TABLE "flashcard" ADD COLUMN     "nextDue" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "deck_ownerId_idx" ON "deck"("ownerId");

-- CreateIndex
CREATE INDEX "flashcard_ownerId_idx" ON "flashcard"("ownerId");

-- CreateIndex
CREATE INDEX "flashcard_deckId_idx" ON "flashcard"("deckId");

-- CreateIndex
CREATE INDEX "flashcard_nextDue_idx" ON "flashcard"("nextDue");

-- CreateIndex
CREATE INDEX "flashcard_deckId_nextDue_idx" ON "flashcard"("deckId", "nextDue");

-- CreateIndex
CREATE INDEX "flashcard_ownerId_nextDue_idx" ON "flashcard"("ownerId", "nextDue");

-- CreateIndex
CREATE INDEX "review_cardId_answeredAt_idx" ON "review"("cardId", "answeredAt");

-- CreateIndex
CREATE INDEX "review_nextDue_idx" ON "review"("nextDue");

-- CreateIndex
CREATE INDEX "topic_ownerId_idx" ON "topic"("ownerId");
