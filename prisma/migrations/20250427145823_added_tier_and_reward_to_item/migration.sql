-- AlterTable
ALTER TABLE "Item" ADD COLUMN     "isReward" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "tier" TEXT;
