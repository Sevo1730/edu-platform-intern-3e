-- CreateEnum
CREATE TYPE "KycStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- AlterEnum
ALTER TYPE "VerificationStatus" ADD VALUE 'REVIEW';

-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "currentVersionId" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "isVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "kycStatus" "KycStatus" NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "Verification" ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "livenessScore" DOUBLE PRECISION,
ADD COLUMN     "matchScore" DOUBLE PRECISION,
ADD COLUMN     "notes" TEXT;
