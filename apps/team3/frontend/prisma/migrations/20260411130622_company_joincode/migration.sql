/*
  Warnings:

  - A unique constraint covering the columns `[joinCode]` on the table `companies` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "companies" ADD COLUMN     "joinCode" TEXT,
ALTER COLUMN "name" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "companies_joinCode_key" ON "companies"("joinCode");
