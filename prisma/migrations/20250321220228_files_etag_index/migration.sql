/*
  Warnings:

  - A unique constraint covering the columns `[etag]` on the table `File` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "File_key_idx";

-- CreateIndex
CREATE UNIQUE INDEX "File_etag_key" ON "File"("etag");

-- CreateIndex
CREATE INDEX "File_etag_idx" ON "File"("etag");
