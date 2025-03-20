/*
  Warnings:

  - Changed the type of `year` on the `Item` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Item" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "files" TEXT[],
ADD COLUMN     "images" TEXT[],
DROP COLUMN "year",
ADD COLUMN     "year" INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX "Account_userId_idx" ON "Account"("userId");

-- CreateIndex
CREATE INDEX "Item_id_idx" ON "Item"("id");

-- CreateIndex
CREATE INDEX "User_id_idx" ON "User"("id");
