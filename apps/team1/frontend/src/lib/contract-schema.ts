import sql from '@/lib/sql';

type SqlClient = typeof sql;
type SchemaState = {
  contractFlowSchemaPromise?: Promise<void>;
};

const globalForContractFlowSchema = globalThis as typeof globalThis & {
  __team1ContractFlowSchema?: SchemaState;
};

function getSchemaState() {
  if (!globalForContractFlowSchema.__team1ContractFlowSchema) {
    globalForContractFlowSchema.__team1ContractFlowSchema = {};
  }

  return globalForContractFlowSchema.__team1ContractFlowSchema;
}

async function runContractFlowSchemaSetup(db: SqlClient) {
  await db /* sql */ `
    DO $$
    BEGIN
      IF to_regtype('"ContractType"') IS NULL THEN
        CREATE TYPE "ContractType" AS ENUM ('TWO_PARTY', 'GUARANTEE', 'SERVICE', 'CUSTOM');
      END IF;
    END $$;
  `;

  await db /* sql */ `
    DO $$
    BEGIN
      IF to_regtype('"ContractStatus"') IS NULL THEN
        CREATE TYPE "ContractStatus" AS ENUM ('DRAFT', 'DISCUSSION', 'POLL', 'VERIFY', 'LOCKED', 'SIGNED');
      END IF;
    END $$;
  `;

  await db /* sql */ `
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_enum
        WHERE enumtypid = '"ContractStatus"'::regtype
          AND enumlabel = 'VERIFY'
      ) THEN
        ALTER TYPE "ContractStatus" ADD VALUE 'VERIFY';
      END IF;
    END $$;
  `;

  await db /* sql */ `
    DO $$
    BEGIN
      IF to_regtype('"ParticipantRole"') IS NULL THEN
        CREATE TYPE "ParticipantRole" AS ENUM ('OWNER', 'MEMBER');
      END IF;
    END $$;
  `;

  await db /* sql */ `
    DO $$
    BEGIN
      IF to_regtype('"FileType"') IS NULL THEN
        CREATE TYPE "FileType" AS ENUM ('PDF', 'WORD', 'EXCEL');
      END IF;
    END $$;
  `;

  await db /* sql */ `
    DO $$
    BEGIN
      IF to_regtype('"VerificationStatus"') IS NULL THEN
        CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'MATCHED', 'FAILED', 'REVIEW');
      END IF;
    END $$;
  `;

  await db /* sql */ `
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_enum
        WHERE enumtypid = '"VerificationStatus"'::regtype
          AND enumlabel = 'REVIEW'
      ) THEN
        ALTER TYPE "VerificationStatus" ADD VALUE 'REVIEW';
      END IF;
    END $$;
  `;

  await db /* sql */ `
    DO $$
    BEGIN
      IF to_regtype('"MessageType"') IS NULL THEN
        CREATE TYPE "MessageType" AS ENUM ('TEXT', 'FILE', 'SYSTEM');
      END IF;
    END $$;
  `;

  await db /* sql */ `
    DO $$
    BEGIN
      IF to_regtype('"PollStatus"') IS NULL THEN
        CREATE TYPE "PollStatus" AS ENUM ('ACTIVE', 'COMPLETED');
      END IF;
    END $$;
  `;

  await db /* sql */ `
    DO $$
    BEGIN
      IF to_regtype('"VoteDecision"') IS NULL THEN
        CREATE TYPE "VoteDecision" AS ENUM ('APPROVE', 'REJECT');
      END IF;
    END $$;
  `;

  await db /* sql */ `
    DO $$
    BEGIN
      IF to_regtype('"UserRole"') IS NULL THEN
        CREATE TYPE "UserRole" AS ENUM ('user', 'admin');
      END IF;
    END $$;
  `;

  await db /* sql */ `
    DO $$
    BEGIN
      IF to_regtype('"KycStatus"') IS NULL THEN
        CREATE TYPE "KycStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');
      END IF;
    END $$;
  `;

  await db /* sql */ `
    CREATE TABLE IF NOT EXISTS "User" (
      "id" TEXT NOT NULL,
      "clerkId" TEXT NOT NULL,
      "email" TEXT,
      "role" "UserRole" NOT NULL DEFAULT 'user',
      "phone" TEXT,
      "username" TEXT,
      "register" TEXT NOT NULL,
      "password" TEXT NOT NULL,
      "avatarUrl" TEXT,
      "isVerified" BOOLEAN NOT NULL DEFAULT FALSE,
      "kycStatus" "KycStatus" NOT NULL DEFAULT 'PENDING',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "User_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "User_clerkId_key" UNIQUE ("clerkId"),
      CONSTRAINT "User_email_key" UNIQUE ("email"),
      CONSTRAINT "User_phone_key" UNIQUE ("phone"),
      CONSTRAINT "User_username_key" UNIQUE ("username"),
      CONSTRAINT "User_register_key" UNIQUE ("register")
    )
  `;

  await db /* sql */ `
    ALTER TABLE "User"
      ADD COLUMN IF NOT EXISTS "clerkId" TEXT,
      ADD COLUMN IF NOT EXISTS "email" TEXT,
      ADD COLUMN IF NOT EXISTS "role" "UserRole" NOT NULL DEFAULT 'user',
      ADD COLUMN IF NOT EXISTS "isVerified" BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS "kycStatus" "KycStatus" NOT NULL DEFAULT 'PENDING'
  `;

  await db /* sql */ `
    UPDATE "User"
    SET "clerkId" = "id"
    WHERE "clerkId" IS NULL
  `;

  await db /* sql */ `
    ALTER TABLE "User"
      ALTER COLUMN "clerkId" SET NOT NULL
  `;

  await db /* sql */ `
    CREATE UNIQUE INDEX IF NOT EXISTS "User_clerkId_key" ON "User"("clerkId")
  `;

  await db /* sql */ `
    CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email")
  `;

  await db /* sql */ `
    CREATE TABLE IF NOT EXISTS "Contract" (
      "id" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "type" "ContractType" NOT NULL,
      "status" "ContractStatus" NOT NULL DEFAULT 'DRAFT',
      "joinCode" TEXT NOT NULL,
      "joinCodeExpiresAt" TIMESTAMP(3),
      "currentVersionId" TEXT,
      "createdById" TEXT NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Contract_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "Contract_joinCode_key" UNIQUE ("joinCode"),
      CONSTRAINT "Contract_createdById_fkey"
        FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
    )
  `;

  await db /* sql */ `
    ALTER TABLE "Contract"
    ADD COLUMN IF NOT EXISTS "currentVersionId" TEXT
  `;

  await db /* sql */ `
    CREATE TABLE IF NOT EXISTS "ContractParticipant" (
      "id" TEXT NOT NULL,
      "contractId" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "role" "ParticipantRole" NOT NULL DEFAULT 'MEMBER',
      "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "ContractParticipant_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "ContractParticipant_contractId_userId_key" UNIQUE ("contractId", "userId"),
      CONSTRAINT "ContractParticipant_contractId_fkey"
        FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT "ContractParticipant_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )
  `;

  await db /* sql */ `
    CREATE TABLE IF NOT EXISTS "ContractFile" (
      "id" TEXT NOT NULL,
      "contractId" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "fileUrl" TEXT NOT NULL,
      "fileType" "FileType" NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "ContractFile_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "ContractFile_contractId_fkey"
        FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )
  `;

  await db /* sql */ `
    CREATE TABLE IF NOT EXISTS "ContractVersion" (
      "id" TEXT NOT NULL,
      "contractId" TEXT NOT NULL,
      "content" JSONB NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "ContractVersion_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "ContractVersion_contractId_fkey"
        FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )
  `;

  await db /* sql */ `
    CREATE TABLE IF NOT EXISTS "ContractEdit" (
      "id" TEXT NOT NULL,
      "versionId" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "before" JSONB NOT NULL,
      "after" JSONB NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "ContractEdit_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "ContractEdit_versionId_fkey"
        FOREIGN KEY ("versionId") REFERENCES "ContractVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT "ContractEdit_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )
  `;

  await db /* sql */ `
    CREATE TABLE IF NOT EXISTS "Message" (
      "id" TEXT NOT NULL,
      "contractId" TEXT NOT NULL,
      "userId" TEXT,
      "content" TEXT NOT NULL,
      "type" "MessageType" NOT NULL DEFAULT 'TEXT',
      "fileUrl" TEXT,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Message_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "Message_contractId_fkey"
        FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT "Message_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
    )
  `;

  await db /* sql */ `
    CREATE TABLE IF NOT EXISTS "Poll" (
      "id" TEXT NOT NULL,
      "contractId" TEXT NOT NULL,
      "createdById" TEXT NOT NULL,
      "status" "PollStatus" NOT NULL DEFAULT 'ACTIVE',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "expiresAt" TIMESTAMP(3),
      CONSTRAINT "Poll_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "Poll_contractId_fkey"
        FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT "Poll_createdById_fkey"
        FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )
  `;

  await db /* sql */ `
    CREATE TABLE IF NOT EXISTS "Vote" (
      "id" TEXT NOT NULL,
      "pollId" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "decision" "VoteDecision" NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Vote_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "Vote_pollId_userId_key" UNIQUE ("pollId", "userId"),
      CONSTRAINT "Vote_pollId_fkey"
        FOREIGN KEY ("pollId") REFERENCES "Poll"("id") ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT "Vote_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )
  `;

  await db /* sql */ `
    CREATE TABLE IF NOT EXISTS "Verification" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "contractId" TEXT NOT NULL,
      "idFrontUrl" TEXT NOT NULL,
      "idBackUrl" TEXT NOT NULL,
      "selfieUrl" TEXT NOT NULL,
      "status" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Verification_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "Verification_contractId_userId_key" UNIQUE ("contractId", "userId"),
      CONSTRAINT "Verification_contractId_fkey"
        FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT "Verification_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )
  `;

  await db /* sql */ `
    ALTER TABLE "Verification"
      ADD COLUMN IF NOT EXISTS "livenessScore" DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS "matchScore" DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS "notes" TEXT,
      ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3)
  `;

  await db /* sql */ `
    CREATE TABLE IF NOT EXISTS "Signature" (
      "id" TEXT NOT NULL,
      "contractId" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "imageUrl" TEXT NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Signature_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "Signature_contractId_userId_key" UNIQUE ("contractId", "userId"),
      CONSTRAINT "Signature_contractId_fkey"
        FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT "Signature_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )
  `;
}

export async function ensureContractFlowSchema(db: SqlClient = sql) {
  const state = getSchemaState();

  if (!state.contractFlowSchemaPromise) {
    state.contractFlowSchemaPromise = runContractFlowSchemaSetup(db).catch(
      (error) => {
        state.contractFlowSchemaPromise = undefined;
        throw error;
      },
    );
  }

  await state.contractFlowSchemaPromise;
}
