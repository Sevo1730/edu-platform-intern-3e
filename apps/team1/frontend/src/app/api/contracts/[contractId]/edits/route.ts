import { NextResponse } from 'next/server';

import { getCurrentAppUser } from '@/lib/current-user';
import { getContractRoomDetails } from '@/lib/contract-room';
import {
  createEmptyEditorContent,
  normalizeEditorContent,
  normalizeEditorSnapshot,
} from '@/lib/document-import';
import sql from '@/lib/sql';

type EditPayload = {
  before?: unknown;
  after?: unknown;
};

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
    const details = await getContractRoomDetails(contractId, user.id);

    if (!details) {
      return NextResponse.json({ error: 'Гэрээ олдсонгүй.' }, { status: 404 });
    }

    if (details.currentMembership === 'none' || !details.canEdit) {
      return NextResponse.json(
        { error: 'Та энэ гэрээг засах эрхгүй байна.' },
        { status: 403 },
      );
    }

    if (!details.canManage && !details.workspaceStarted) {
      return NextResponse.json(
        { error: 'Үүсгэгч ажлын өрөөг нээсний дараа засварлана.' },
        { status: 403 },
      );
    }

    const { before = null, after = null } = (await request
      .json()
      .catch(() => ({}))) as EditPayload;

    const normalizedBefore = normalizeEditorSnapshot(before);
    const normalizedAfter = normalizeEditorSnapshot(after);
    const serializedBefore = JSON.stringify(normalizedBefore);
    const serializedAfter = JSON.stringify(normalizedAfter);

    if (serializedBefore === serializedAfter) {
      return NextResponse.json({ success: true, skipped: true });
    }

    const [contract] = await sql /* sql */ `
      SELECT "id", "currentVersionId"
      FROM "Contract"
      WHERE "id" = ${contractId}
      LIMIT 1
    `;

    if (!contract) {
      return NextResponse.json({ error: 'Гэрээ олдсонгүй.' }, { status: 404 });
    }

    let versionId = contract.currentVersionId as string | null;

    if (!versionId) {
      const [latestVersion] = await sql /* sql */ `
        SELECT "id"
        FROM "ContractVersion"
        WHERE "contractId" = ${contractId}
        ORDER BY "createdAt" DESC
        LIMIT 1
      `;

      if (latestVersion?.id) {
        versionId = latestVersion.id;
      } else {
        versionId = crypto.randomUUID();

        await sql /* sql */ `
          INSERT INTO "ContractVersion" ("id", "contractId", "content", "createdAt")
          VALUES (
            ${versionId},
            ${contractId},
            ${sql.json(
              normalizeEditorContent(
                normalizedAfter ??
                  normalizedBefore ??
                  createEmptyEditorContent(),
              ),
            )},
            NOW()
          )
        `;
      }

      await sql /* sql */ `
        UPDATE "Contract"
        SET "currentVersionId" = ${versionId}, "updatedAt" = NOW()
        WHERE "id" = ${contractId}
      `;
    }

    const editId = crypto.randomUUID();

    await sql.begin(async (tx) => {
      await tx /* sql */ `
        INSERT INTO "ContractEdit" (
          "id",
          "versionId",
          "userId",
          "before",
          "after",
          "createdAt",
          "updatedAt"
        )
        VALUES (
          ${editId},
          ${versionId},
          ${user.id},
          ${sql.json(normalizedBefore)},
          ${sql.json(normalizedAfter)},
          NOW(),
          NOW()
        )
      `;

      await tx /* sql */ `
        UPDATE "ContractVersion"
        SET "content" = ${sql.json(
          normalizeEditorContent(
            normalizedAfter ?? normalizedBefore ?? createEmptyEditorContent(),
          ),
        )}
        WHERE "id" = ${versionId}
      `;

      await tx /* sql */ `
        UPDATE "Contract"
        SET "updatedAt" = NOW()
        WHERE "id" = ${contractId}
      `;
    });

    return NextResponse.json({ success: true, id: editId }, { status: 201 });
  } catch (error) {
    console.error('Failed to create contract edit', error);

    return NextResponse.json(
      { error: getErrorMessage(error, 'Өөрчлөлтийг хадгалж чадсангүй.') },
      { status: 500 },
    );
  }
}
