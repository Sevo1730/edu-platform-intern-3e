/*
  Warnings:

  - A unique constraint covering the columns `[clerkId]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Existing rows are backfilled from `id` before `clerkId` is set to NOT NULL.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "clerkId" TEXT;

-- Backfill old rows that used the app user id directly.
UPDATE "User"
SET "clerkId" = "id"
WHERE "clerkId" IS NULL;

ALTER TABLE "User" ALTER COLUMN "clerkId" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_clerkId_key" ON "User"("clerkId");
