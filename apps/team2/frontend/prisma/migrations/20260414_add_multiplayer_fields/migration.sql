-- DropForeignKey
ALTER TABLE "SessionPlayer" DROP CONSTRAINT IF EXISTS "SessionPlayer_userId_fkey";

-- DropIndex
DROP INDEX IF EXISTS "SessionPlayer_sessionId_userId_key";

-- AlterTable
ALTER TABLE "GameSession"
  ADD COLUMN IF NOT EXISTS "inviteCode" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "maxPlayers" INTEGER NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS "wordSource" TEXT;

-- AlterTable
ALTER TABLE "SessionPlayer"
  ADD COLUMN IF NOT EXISTS "guestName" TEXT,
  ADD COLUMN IF NOT EXISTS "guestToken" TEXT NOT NULL DEFAULT '',
  ALTER COLUMN "userId" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "GameSession_inviteCode_key" ON "GameSession"("inviteCode");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "SessionPlayer_sessionId_guestToken_key" ON "SessionPlayer"("sessionId", "guestToken");

-- AddForeignKey
ALTER TABLE "SessionPlayer" ADD CONSTRAINT "SessionPlayer_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
