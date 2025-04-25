/*
  Warnings:

  - You are about to drop the column `primary` on the `File` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "File" DROP COLUMN "primary";

-- AlterTable
ALTER TABLE "Item" ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'draft';
