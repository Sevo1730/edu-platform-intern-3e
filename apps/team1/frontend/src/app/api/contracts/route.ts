import { NextResponse } from 'next/server';

import { syncContractStatus } from '@/lib/contract-status';
import { saveUploadedContractFile } from '@/lib/contract-file-storage';
import {
  createUniqueJoinCode,
  ensureJoinCodeExpiryColumn,
} from '@/lib/contract-room';
import { getCurrentAppUser } from '@/lib/current-user';
import {
  importFileToEditorContent,
  normalizeEditorContent,
} from '@/lib/document-import';
import {
  categoryToContractType,
  contractStatusToDashboardStatus,
  contractTypeToCategory,
  fileNameToFileType,
  formatDate,
} from '@/lib/contracts';
import sql from '@/lib/sql';

type SavedContractRow = {
  id: string;
  name: string;
  type: 'TWO_PARTY' | 'GUARANTEE' | 'SERVICE' | 'CUSTOM';
  status: 'DRAFT' | 'DISCUSSION' | 'POLL' | 'VERIFY' | 'LOCKED' | 'SIGNED';
  joinCode: string;
  joinCodeExpiresAt: string | Date | null;
  updatedAt: string | Date;
};

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export async function GET() {
  try {
    const user = await getCurrentAppUser();
    await ensureJoinCodeExpiryColumn();
    const contracts = await sql /* sql */ `
      SELECT
        c."id",
        c."name",
        c."type",
        c."createdById",
        c."updatedAt",
        c."joinCode",
        CASE
          WHEN latest_verification."status" = 'FAILED' THEN 'LOCKED'
          WHEN latest_verification."status" = 'MATCHED' THEN 'SIGNED'
          WHEN EXISTS (
            SELECT 1
            FROM "ContractVersion" cv
            WHERE cv."contractId" = c."id"
          ) THEN 'DISCUSSION'
          ELSE 'DRAFT'
        END AS "status",
        COUNT(cp_all."id")::int AS "participants"
      FROM "Contract" c
      JOIN "ContractParticipant" cp_user
        ON cp_user."contractId" = c."id"
      LEFT JOIN "ContractParticipant" cp_all
        ON cp_all."contractId" = c."id"
      LEFT JOIN LATERAL (
        SELECT v."status"
        FROM "Verification" v
        WHERE v."contractId" = c."id"
        ORDER BY v."createdAt" DESC
        LIMIT 1
      ) latest_verification ON TRUE
      WHERE cp_user."userId" = ${user.id}
      GROUP BY c."id", latest_verification."status"
      ORDER BY c."updatedAt" DESC
    `;

    return NextResponse.json(
      contracts.map((contract) => ({
        id: contract.id,
        name: contract.name,
        category: contractTypeToCategory(contract.type),
        status: contractStatusToDashboardStatus(contract.status),
        canDelete: contract.createdById === user.id,
        participants: contract.participants,
        maxParticipants: 4,
        lastUpdated: formatDate(contract.updatedAt),
        joinCode: contract.joinCode,
      })),
    );
  } catch (error) {
    console.error('Failed to fetch contracts', error);
    return NextResponse.json(
      { error: getErrorMessage(error, 'Гэрээнүүдийг ачаалж чадсангүй.') },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentAppUser();
    await ensureJoinCodeExpiryColumn();
    const formData = await request.formData();

    const name = String(formData.get('name') ?? '').trim();
    const category = String(formData.get('category') ?? '').trim();
    const requestedJoinCode = String(formData.get('joinCode') ?? '')
      .trim()
      .toUpperCase();
    const file = formData.get('file');

    if (!name || !category || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'Нэр, ангилал, файл бүгд шаардлагатай.' },
        { status: 400 },
      );
    }

    const joinCode =
      requestedJoinCode.length === 6
        ? await createUniqueJoinCode(requestedJoinCode)
        : await createUniqueJoinCode();
    const contractId = crypto.randomUUID();
    const storedFileUrl = await saveUploadedContractFile(file, joinCode);
    const importedContent = normalizeEditorContent(
      await importFileToEditorContent(file),
    );
    let savedContract: SavedContractRow | undefined;

    await sql.begin(async (tx) => {
      [savedContract] = await tx /* sql */ `
        INSERT INTO "Contract" (
          "id",
          "name",
          "type",
          "status",
          "joinCode",
          "joinCodeExpiresAt",
          "createdById",
          "createdAt",
          "updatedAt"
        )
        VALUES (
          ${contractId},
          ${name},
          ${categoryToContractType(category)},
          ${'DRAFT'},
          ${joinCode},
          NOW() + INTERVAL '5 minutes',
          ${user.id},
          NOW(),
          NOW()
        )
        RETURNING "id", "name", "type", "status", "joinCode", "joinCodeExpiresAt", "updatedAt"
      `;

      await tx /* sql */ `
        INSERT INTO "ContractParticipant" ("id", "contractId", "userId", "role", "joinedAt")
        VALUES (${crypto.randomUUID()}, ${contractId}, ${user.id}, ${'OWNER'}, NOW())
      `;

      await tx /* sql */ `
        INSERT INTO "ContractFile" ("id", "contractId", "name", "fileUrl", "fileType", "createdAt")
        VALUES (
          ${crypto.randomUUID()},
          ${contractId},
          ${file.name},
          ${storedFileUrl},
          ${fileNameToFileType(file.name)},
          NOW()
        )
      `;

      await tx /* sql */ `
        INSERT INTO "ContractVersion" ("id", "contractId", "content", "createdAt")
        VALUES (
          ${crypto.randomUUID()},
          ${contractId},
          ${tx.json(importedContent)},
          NOW()
        )
      `;

      await syncContractStatus(contractId, tx);
    });

    if (!savedContract) {
      return NextResponse.json(
        { error: 'Гэрээ хадгалж чадсангүй.' },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        id: savedContract.id,
        name: savedContract.name,
        category: contractTypeToCategory(savedContract.type),
        status: contractStatusToDashboardStatus(savedContract.status),
        participants: 1,
        maxParticipants: 4,
        lastUpdated: formatDate(new Date(savedContract.updatedAt)),
        joinCode: savedContract.joinCode,
        joinCodeExpiresAt: savedContract.joinCodeExpiresAt
          ? new Date(savedContract.joinCodeExpiresAt).toISOString()
          : null,
        joinCodeActive: true,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Failed to create contract', error);
    return NextResponse.json(
      { error: getErrorMessage(error, 'Гэрээ үүсгэж чадсангүй.') },
      { status: 500 },
    );
  }
}
