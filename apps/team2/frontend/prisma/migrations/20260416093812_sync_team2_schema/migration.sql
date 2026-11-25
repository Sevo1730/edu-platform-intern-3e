/*
  Warnings:

  - You are about to drop the column `coinReward` on the `DailyTask` table. All the data in the column will be lost.
  - You are about to drop the column `date` on the `DailyTask` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `DailyTask` table. All the data in the column will be lost.
  - You are about to drop the column `gameId` on the `DailyTask` table. All the data in the column will be lost.
  - You are about to drop the column `icon` on the `DailyTask` table. All the data in the column will be lost.
  - You are about to drop the column `maxProgress` on the `DailyTask` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `DailyTask` table. All the data in the column will be lost.
  - You are about to drop the column `xpReward` on the `DailyTask` table. All the data in the column will be lost.
  - Added the required column `expiresAt` to the `DailyTask` table without a default value. This is not possible if the table is not empty.
  - Added the required column `templateId` to the `DailyTask` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- AlterEnum
ALTER TYPE "GameType" ADD VALUE 'SPACE_SHOOTER';

-- AlterTable
ALTER TABLE "DailyTask" DROP COLUMN "coinReward",
DROP COLUMN "date",
DROP COLUMN "description",
DROP COLUMN "gameId",
DROP COLUMN "icon",
DROP COLUMN "maxProgress",
DROP COLUMN "title",
DROP COLUMN "xpReward",
ADD COLUMN     "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "baselineValue" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "expiresAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "templateId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Game1Stats" ADD COLUMN     "bestWpm" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "racesCompleted" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "racesWon" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Game2Stats" ADD COLUMN     "bestScore" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "enemiesKilled" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "gamesCompleted" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Game3Stats" ADD COLUMN     "bestFinishTime" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "racesCompleted" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "racesWon" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "GameSession" ALTER COLUMN "inviteCode" DROP DEFAULT;

-- AlterTable
ALTER TABLE "RelaxingGameStats" ADD COLUMN     "sessionsPlayed" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "SessionPlayer" ALTER COLUMN "guestToken" DROP DEFAULT;

-- CreateTable
CREATE TABLE "TaskTemplate" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "difficulty" "Difficulty" NOT NULL,
    "condition" TEXT NOT NULL,
    "target" INTEGER NOT NULL,
    "xpReward" INTEGER NOT NULL,
    "coinReward" INTEGER NOT NULL,
    "duration" INTEGER NOT NULL,

    CONSTRAINT "TaskTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Game2Leaderboard" (
    "id" TEXT NOT NULL,
    "playerName" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "wave" INTEGER NOT NULL,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Game2Leaderboard_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Game2Leaderboard_score_idx" ON "Game2Leaderboard"("score");

-- CreateIndex
CREATE INDEX "Game2Leaderboard_createdAt_idx" ON "Game2Leaderboard"("createdAt");

-- AddForeignKey
ALTER TABLE "DailyTask" ADD CONSTRAINT "DailyTask_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "TaskTemplate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Game2Leaderboard" ADD CONSTRAINT "Game2Leaderboard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
