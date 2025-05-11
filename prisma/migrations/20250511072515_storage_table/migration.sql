-- CreateTable
CREATE TABLE "Storage" (
    "id" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "fileCount" INTEGER NOT NULL,
    "imageCount" INTEGER NOT NULL,
    "userId" TEXT,

    CONSTRAINT "Storage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Storage_userId_key" ON "Storage"("userId");

-- CreateIndex
CREATE INDEX "Storage_id_idx" ON "Storage"("id");

-- AddForeignKey
ALTER TABLE "Storage" ADD CONSTRAINT "Storage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
