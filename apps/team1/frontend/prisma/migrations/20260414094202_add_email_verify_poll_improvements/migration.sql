/*
  Warnings:

  - A unique constraint covering the columns `[email]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[contractId,userId]` on the table `Verification` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `createdById` to the `Poll` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "ContractStatus" ADD VALUE 'VERIFY';

-- AlterTable
ALTER TABLE "Poll" ADD COLUMN     "createdById" TEXT NOT NULL,
ADD COLUMN     "expiresAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "email" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Verification_contractId_userId_key" ON "Verification"("contractId", "userId");

-- AddForeignKey
ALTER TABLE "Poll" ADD CONSTRAINT "Poll_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Verification" ADD CONSTRAINT "Verification_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
