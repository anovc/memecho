-- AlterTable
ALTER TABLE "deck" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "flashcard" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "topic" ADD COLUMN     "deletedAt" TIMESTAMP(3);
