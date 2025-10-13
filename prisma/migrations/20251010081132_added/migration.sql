/*
  Warnings:

  - You are about to drop the column `nextDue` on the `flashcard` table. All the data in the column will be lost.
  - Added the required column `userId` to the `review` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "flashcard_deckId_nextDue_idx";

-- DropIndex
DROP INDEX "flashcard_nextDue_idx";

-- DropIndex
DROP INDEX "flashcard_ownerId_nextDue_idx";

-- DropIndex
DROP INDEX "review_nextDue_idx";

-- AlterTable
ALTER TABLE "flashcard" DROP COLUMN "nextDue";

-- AlterTable
ALTER TABLE "review" ADD COLUMN     "userId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "card_progress" (
    "userId" TEXT NOT NULL,
    "cardId" TEXT NOT NULL,
    "fsrsState" JSONB NOT NULL,
    "nextDue" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "card_progress_pkey" PRIMARY KEY ("userId","cardId")
);

-- CreateIndex
CREATE INDEX "card_progress_nextDue_idx" ON "card_progress"("nextDue");

-- CreateIndex
CREATE INDEX "review_userId_cardId_answeredAt_idx" ON "review"("userId", "cardId", "answeredAt");

-- CreateIndex
CREATE INDEX "review_userId_nextDue_idx" ON "review"("userId", "nextDue");

-- AddForeignKey
ALTER TABLE "review" ADD CONSTRAINT "review_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_progress" ADD CONSTRAINT "card_progress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_progress" ADD CONSTRAINT "card_progress_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "flashcard"("id") ON DELETE CASCADE ON UPDATE CASCADE;
