/*
  Warnings:

  - You are about to drop the column `subscriptionPermanent` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "subscriptionPermanent",
ADD COLUMN     "unlimited" BOOLEAN DEFAULT false;
