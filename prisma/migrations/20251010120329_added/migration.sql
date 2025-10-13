-- CreateTable
CREATE TABLE "saved_deck" (
    "userId" TEXT NOT NULL,
    "deckId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "saved_deck_pkey" PRIMARY KEY ("userId","deckId")
);

-- CreateIndex
CREATE INDEX "saved_deck_userId_idx" ON "saved_deck"("userId");

-- CreateIndex
CREATE INDEX "saved_deck_deckId_idx" ON "saved_deck"("deckId");

-- CreateIndex
CREATE INDEX "deck_deletedAt_idx" ON "deck"("deletedAt");

-- CreateIndex
CREATE INDEX "flashcard_deletedAt_idx" ON "flashcard"("deletedAt");

-- AddForeignKey
ALTER TABLE "saved_deck" ADD CONSTRAINT "saved_deck_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_deck" ADD CONSTRAINT "saved_deck_deckId_fkey" FOREIGN KEY ("deckId") REFERENCES "deck"("id") ON DELETE CASCADE ON UPDATE CASCADE;
