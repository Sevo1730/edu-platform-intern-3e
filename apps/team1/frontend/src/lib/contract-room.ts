import {
  contractStatusToDashboardStatus,
  contractTypeToCategory,
  formatDate,
  type DashboardContractStatus,
} from '@/lib/contracts';
import { ensureContractFlowSchema } from '@/lib/contract-schema';
import sql from '@/lib/sql';

type SqlClient = typeof sql;
type ContractRoomState = {
  consultantTablePromise?: Promise<void>;
  joinCodeExpiryPromise?: Promise<void>;
};

const globalForContractRoom = globalThis as typeof globalThis & {
  __team1ContractRoomState?: ContractRoomState;
};

function getContractRoomState() {
  if (!globalForContractRoom.__team1ContractRoomState) {
    globalForContractRoom.__team1ContractRoomState = {};
  }

  return globalForContractRoom.__team1ContractRoomState;
}
type JoinContractLookup = {
  id: string;
  joinCode: string;
  joinCodeActive: boolean;
};

const JOIN_CODE_CHARSET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const JOIN_CODE_VARIANTS: Record<string, string[]> = {
  '0': ['0', 'O'],
  O: ['O', '0'],
  '1': ['1', 'I', 'L'],
  I: ['I', '1', 'L'],
  L: ['L', '1', 'I'],
};
const MAX_JOIN_CODE_LOOKUP_CANDIDATES = 32;

export type ContractMembership =
  | 'owner'
  | 'participant'
  | 'consultant'
  | 'none';

export type RoomPerson = {
  userId: string;
  name: string;
  joinedAt: string;
};

export type ContractRoomDetails = {
  id: string;
  name: string;
  category: string;
  joinCode: string;
  joinCodeExpiresAt: string | null;
  joinCodeActive: boolean;
  status: DashboardContractStatus;
  lastUpdated: string;
  maxParticipants: number;
  creatorId: string;
  currentMembership: ContractMembership;
  canManage: boolean;
  canEdit: boolean;
  canVerify: boolean;
  workspaceStarted: boolean;
  officialParticipants: RoomPerson[];
  consultants: RoomPerson[];
  mainParticipantsCount: number;
};

export async function ensureConsultantTable(db: SqlClient = sql) {
  const state = getContractRoomState();

  if (!state.consultantTablePromise) {
    state.consultantTablePromise = (async () => {
      await ensureContractFlowSchema(db);
      await db /* sql */ `
        CREATE TABLE IF NOT EXISTS "ContractConsultant" (
          "id" TEXT NOT NULL,
          "contractId" TEXT NOT NULL,
          "userId" TEXT NOT NULL,
          "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "ContractConsultant_pkey" PRIMARY KEY ("id"),
          CONSTRAINT "ContractConsultant_contractId_userId_key" UNIQUE ("contractId", "userId"),
          CONSTRAINT "ContractConsultant_contractId_fkey"
            FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE,
          CONSTRAINT "ContractConsultant_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
        )
      `;
    })().catch((error) => {
      state.consultantTablePromise = undefined;
      throw error;
    });
  }

  await state.consultantTablePromise;
}

export async function ensureJoinCodeExpiryColumn(db: SqlClient = sql) {
  const state = getContractRoomState();

  if (!state.joinCodeExpiryPromise) {
    state.joinCodeExpiryPromise = (async () => {
      await ensureContractFlowSchema(db);
      await db /* sql */ `
        ALTER TABLE "Contract"
        ADD COLUMN IF NOT EXISTS "joinCodeExpiresAt" TIMESTAMP(3)
      `;
    })().catch((error) => {
      state.joinCodeExpiryPromise = undefined;
      throw error;
    });
  }

  await state.joinCodeExpiryPromise;
}

export function generateJoinCode(): string {
  let code = '';

  for (let i = 0; i < 6; i += 1) {
    code +=
      JOIN_CODE_CHARSET[Math.floor(Math.random() * JOIN_CODE_CHARSET.length)];
  }

  return code;
}

export function getJoinCodeLookupCandidates(value: string) {
  const normalized = value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);

  if (!normalized) {
    return [];
  }

  const candidates = new Set<string>();

  const buildCandidate = (index: number, current: string) => {
    if (candidates.size >= MAX_JOIN_CODE_LOOKUP_CANDIDATES) {
      return;
    }

    if (index === normalized.length) {
      candidates.add(current);
      return;
    }

    const char = normalized[index];
    const variants = JOIN_CODE_VARIANTS[char] ?? [char];

    for (const variant of variants) {
      buildCandidate(index + 1, `${current}${variant}`);
    }
  };

  buildCandidate(0, '');

  return Array.from(candidates);
}

async function getContractByJoinCode(
  joinCode: string,
  db: SqlClient,
): Promise<JoinContractLookup | null> {
  const [contract] = await db /* sql */ `
    SELECT
      "id",
      "joinCode",
      CASE
        WHEN "joinCodeExpiresAt" IS NULL THEN TRUE
        ELSE "joinCodeExpiresAt" > NOW()
      END AS "joinCodeActive"
    FROM "Contract"
    WHERE "joinCode" = ${joinCode}
    LIMIT 1
  `;

  if (!contract) {
    return null;
  }

  return {
    id: contract.id,
    joinCode: contract.joinCode,
    joinCodeActive: Boolean(contract.joinCodeActive),
  };
}

export async function findContractByJoinCode(
  joinCode: string,
  db: SqlClient = sql,
) {
  const candidates = getJoinCodeLookupCandidates(joinCode);

  if (candidates.length === 0) {
    return {
      contract: null,
      ambiguous: false,
    };
  }

  const exactMatch = await getContractByJoinCode(candidates[0], db);

  if (exactMatch) {
    return {
      contract: exactMatch,
      ambiguous: false,
    };
  }

  const fuzzyMatches = new Map<string, JoinContractLookup>();

  for (const candidate of candidates.slice(1)) {
    const contract = await getContractByJoinCode(candidate, db);

    if (contract) {
      fuzzyMatches.set(contract.id, contract);
    }

    if (fuzzyMatches.size > 1) {
      return {
        contract: null,
        ambiguous: true,
      };
    }
  }

  return {
    contract: fuzzyMatches.values().next().value ?? null,
    ambiguous: false,
  };
}

export async function createUniqueJoinCode(
  preferredCode?: string,
  db: SqlClient = sql,
) {
  if (preferredCode) {
    const existingPreferred = await db /* sql */ `
      SELECT "id"
      FROM "Contract"
      WHERE "joinCode" = ${preferredCode}
      LIMIT 1
    `;

    if (existingPreferred.length === 0) {
      return preferredCode;
    }
  }

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const joinCode = generateJoinCode();
    const existing = await db /* sql */ `
      SELECT "id"
      FROM "Contract"
      WHERE "joinCode" = ${joinCode}
      LIMIT 1
    `;

    if (existing.length === 0) {
      return joinCode;
    }
  }

  throw new Error('Unable to generate a unique join code.');
}

export async function getContractRoomDetails(
  contractId: string,
  currentUserId?: string,
  db: SqlClient = sql,
): Promise<ContractRoomDetails | null> {
  await ensureConsultantTable(db);
  await ensureJoinCodeExpiryColumn(db);

  const [contract] = await db /* sql */ `
    SELECT
      "id",
      "name",
      "type",
      "status",
      "joinCode",
      EXTRACT(EPOCH FROM "joinCodeExpiresAt") * 1000 AS "joinCodeExpiresAtMs",
      CASE
        WHEN "joinCodeExpiresAt" IS NULL THEN TRUE
        ELSE "joinCodeExpiresAt" > NOW()
      END AS "joinCodeActive",
     "updatedAt",
      "createdById",
      "currentVersionId"
    FROM "Contract"
    WHERE "id" = ${contractId}
    LIMIT 1
  `;

  if (!contract) {
    return null;
  }

  const officialParticipants = await db /* sql */ `
    SELECT
      cp."userId",
      COALESCE(u."username", u."register") AS "name",
      cp."role",
      cp."joinedAt"
    FROM "ContractParticipant" cp
    JOIN "User" u
      ON u."id" = cp."userId"
    WHERE cp."contractId" = ${contractId}
    ORDER BY CASE WHEN cp."role" = 'OWNER' THEN 0 ELSE 1 END, cp."joinedAt" ASC
  `;

  const consultants = await db /* sql */ `
    SELECT
      cc."userId",
      COALESCE(u."username", u."register") AS "name",
      cc."joinedAt"
    FROM "ContractConsultant" cc
    JOIN "User" u
      ON u."id" = cc."userId"
    WHERE cc."contractId" = ${contractId}
    ORDER BY cc."joinedAt" ASC
  `;

  const owner = officialParticipants.find(
    (participant) => participant.role === 'OWNER',
  );
  const memberRow = officialParticipants.find(
    (participant) =>
      participant.userId === currentUserId && participant.role === 'MEMBER',
  );
  const consultantRow = consultants.find(
    (consultant) => consultant.userId === currentUserId,
  );

  const currentMembership: ContractMembership =
    owner?.userId === currentUserId
      ? 'owner'
      : memberRow
        ? 'participant'
        : consultantRow
          ? 'consultant'
          : 'none';

  return {
    workspaceStarted: Boolean(contract.currentVersionId),
    id: contract.id,
    name: contract.name,
    category: contractTypeToCategory(contract.type),
    joinCode: contract.joinCode,
    joinCodeExpiresAt: contract.joinCodeExpiresAtMs
      ? new Date(Number(contract.joinCodeExpiresAtMs)).toISOString()
      : null,
    joinCodeActive: Boolean(contract.joinCodeActive),
    status: contractStatusToDashboardStatus(contract.status),
    lastUpdated: formatDate(contract.updatedAt),
    maxParticipants: 4,
    creatorId: contract.createdById,
    currentMembership,
    canManage: currentMembership === 'owner',
    canEdit:
      currentMembership === 'owner' || currentMembership === 'participant',
    canVerify:
      currentMembership === 'owner' || currentMembership === 'participant',
    officialParticipants: officialParticipants.map((participant) => ({
      userId: participant.userId,
      name: participant.name,
      joinedAt: formatDate(participant.joinedAt),
    })),
    consultants: consultants.map((consultant) => ({
      userId: consultant.userId,
      name: consultant.name,
      joinedAt: formatDate(consultant.joinedAt),
    })),
    mainParticipantsCount: officialParticipants.filter(
      (participant) => participant.role === 'MEMBER',
    ).length,
  };
}
