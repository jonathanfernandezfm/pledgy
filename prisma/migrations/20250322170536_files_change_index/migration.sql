/*
  Warnings:

  - You are about to drop the column `etag` on the `File` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "File_etag_idx";

-- DropIndex
DROP INDEX "File_etag_key";

-- CreateIndex
CREATE INDEX "File_key_idx" ON "File"("key");
