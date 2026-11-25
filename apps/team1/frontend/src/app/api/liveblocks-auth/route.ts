import { Liveblocks } from '@liveblocks/node';
import { NextResponse } from 'next/server';

import { getCollaboratorColor } from '@/lib/collab-colors';
import { ensureContractFlowSchema } from '@/lib/contract-schema';
import { getCurrentAppUser } from '@/lib/current-user';
import sql from '@/lib/sql';

const liveblocksSecret = process.env.LIVEBLOCKS_SECRET_KEY;
const liveblocks = liveblocksSecret
  ? new Liveblocks({
      secret: liveblocksSecret,
    })
  : null;

const ROOM_PREFIX = 'contract-';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function toNonEmptyString(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

async function canAccessContractRoom(contractId: string, userId: string) {
  const [consultantTableStatus] = await sql /* sql */ `
    SELECT to_regclass('"ContractConsultant"') IS NOT NULL AS "exists"
  `;

  const consultantTableExists = Boolean(consultantTableStatus?.exists);

  const [contract] = consultantTableExists
    ? await sql /* sql */ `
        SELECT
          c."id",
          c."createdById" = ${userId} AS "isOwner",
          c."currentVersionId" IS NOT NULL AS "workspaceStarted",
          cp."id" IS NOT NULL AS "isParticipant",
          cc."id" IS NOT NULL AS "isConsultant"
        FROM "Contract" c
        LEFT JOIN "ContractParticipant" cp
          ON cp."contractId" = c."id"
          AND cp."userId" = ${userId}
        LEFT JOIN "ContractConsultant" cc
          ON cc."contractId" = c."id"
          AND cc."userId" = ${userId}
        WHERE c."id" = ${contractId}
        LIMIT 1
      `
    : await sql /* sql */ `
        SELECT
          c."id",
          c."createdById" = ${userId} AS "isOwner",
          c."currentVersionId" IS NOT NULL AS "workspaceStarted",
          cp."id" IS NOT NULL AS "isParticipant",
          FALSE AS "isConsultant"
        FROM "Contract" c
        LEFT JOIN "ContractParticipant" cp
          ON cp."contractId" = c."id"
          AND cp."userId" = ${userId}
        WHERE c."id" = ${contractId}
        LIMIT 1
      `;

  if (!contract) return false;
  if (contract.isOwner) return true;
  if (!contract.workspaceStarted) return false;

  return Boolean(contract.isParticipant || contract.isConsultant);
}

export async function POST(request: Request) {
  try {
    await ensureContractFlowSchema();

    if (!liveblocks) {
      return NextResponse.json(
        { error: 'LIVEBLOCKS_SECRET_KEY тохируулагдаагүй байна.' },
        { status: 500 },
      );
    }

    const user = await getCurrentAppUser();

    const { room } = (await request.json()) as { room?: string };

    if (!room || !room.startsWith(ROOM_PREFIX)) {
      return NextResponse.json(
        { error: 'Хүчингүй room id байна.' },
        { status: 400 },
      );
    }

    const contractId = room.slice(ROOM_PREFIX.length);

    if (!(await canAccessContractRoom(contractId, user.id))) {
      return NextResponse.json(
        { error: 'Та энэ room-д нэвтрэх эрхгүй байна.' },
        { status: 403 },
      );
    }

    const session = liveblocks.prepareSession(user.id, {
      userInfo: {
        name:
          toNonEmptyString(user.username) ??
          toNonEmptyString(user.email) ??
          'Хэрэглэгч',
        color: getCollaboratorColor(user.id).hex,
        avatar: toNonEmptyString(user.avatarUrl) ?? undefined,
      },
    });

    session.allow(room, session.FULL_ACCESS);

    const { status, body } = await session.authorize();

    return new NextResponse(body, { status });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Эхлээд нэвтэрч байж баримт засна уу.' },
        { status: 401 },
      );
    }

    console.error('Failed to authorize liveblocks session', error);

    return NextResponse.json(
      { error: 'Realtime холболт үүсгэж чадсангүй.' },
      { status: 500 },
    );
  }
}
