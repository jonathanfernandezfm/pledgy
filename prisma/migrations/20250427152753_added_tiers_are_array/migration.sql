/*
  Warnings:

  - The `tier` column on the `Item` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `rewardTier` column on the `Item` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "Item" DROP COLUMN "tier",
ADD COLUMN     "tier" TEXT[],
DROP COLUMN "rewardTier",
ADD COLUMN     "rewardTier" TEXT[];
