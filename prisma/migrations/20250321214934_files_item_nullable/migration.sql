/*
  Warnings:

  - Added the required column `etag` to the `File` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "File" ADD COLUMN     "etag" TEXT NOT NULL,
ALTER COLUMN "itemId" DROP NOT NULL;
