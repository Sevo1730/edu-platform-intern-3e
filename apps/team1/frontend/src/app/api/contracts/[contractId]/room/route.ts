import { NextResponse } from 'next/server';

import { syncContractStatus } from '@/lib/contract-status';
import { ensureConsultantTable } from '@/lib/contract-room';
import { getCurrentAppUser } from '@/lib/current-user';
import {
  createEmptyEditorContent,
  normalizeEditorContent,
} from '@/lib/document-import';
import sql from '@/lib/sql';

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ contractId: string }> },
) {
  try {
    const user = await getCurrentAppUser();
    const { contractId } = await context.params;

    await ensureConsultantTable();

    const [contract] = await sql /* sql */ `
      SELECT "id", "createdById", "currentVersionId"
      FROM "Contract"
      WHERE "id" = ${contractId}
      LIMIT 1
    `;

    if (!contract) {
      return NextResponse.json({ error: 'Гэрээ олдсонгүй.' }, { status: 404 });
    }

    if (contract.createdById !== user.id) {
      return NextResponse.json(
        { error: 'Зөвхөн гэрээ үүсгэгч ажлын өрөөг нээнэ.' },
        { status: 403 },
      );
    }

    let versionId = contract.currentVersionId;

    if (!versionId) {
      const [latestVersion] = await sql /* sql */ `
        SELECT "id"
        FROM "ContractVersion"
        WHERE "contractId" = ${contractId}
        ORDER BY "createdAt" DESC
        LIMIT 1
      `;

      if (latestVersion) {
        versionId = latestVersion.id;
      } else {
        const createdVersionId = crypto.randomUUID();

        await sql /* sql */ `
          INSERT INTO "ContractVersion" ("id", "contractId", "content", "createdAt")
          VALUES (
            ${createdVersionId},
            ${contractId},
            ${sql.json(normalizeEditorContent(createEmptyEditorContent()))},
            NOW()
          )
        `;

        versionId = createdVersionId;
      }

      await sql /* sql */ `
        UPDATE "Contract"
        SET "currentVersionId" = ${versionId}, "updatedAt" = NOW()
        WHERE "id" = ${contractId}
      `;
    }

    const status = await syncContractStatus(contractId);

    return NextResponse.json({
      contractId,
      roomCreated: true,
      status,
      access: 'owner',
      workspaceStarted: true,
    });
  } catch (error) {
    console.error('Failed to create contract room', error);
    return NextResponse.json(
      { error: getErrorMessage(error, 'Өрөө үүсгэж чадсангүй.') },
      { status: 500 },
    );
  }
}
