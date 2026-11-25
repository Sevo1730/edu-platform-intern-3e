import { NextResponse } from 'next/server';

import { ensureConsultantTable, getContractRoomDetails } from '@/lib/contract-room';
import { getCurrentAppUser } from '@/lib/current-user';
import { isMissingMessageReadTableError } from '@/lib/db-errors';
import { ensureMessageReadTable } from '@/lib/message-read';
import sql from '@/lib/sql';

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ contractId: string }> },
) {
  try {
    const user = await getCurrentAppUser();
    const { contractId } = await context.params;
    const details = await getContractRoomDetails(contractId, user.id);

    if (!details) {
      return NextResponse.json(
        { error: 'Гэрээ олдсонгүй.' },
        { status: 404 },
      );
    }

    if (details.currentMembership === 'none') {
      return NextResponse.json(
        { error: 'Та энэ гэрээний мэдээллийг харах эрхгүй байна.' },
        { status: 403 },
      );
    }

    const [attachedFile] = await sql/* sql */ `
      SELECT "id", "name", "fileUrl", "fileType", "createdAt"
      FROM "ContractFile"
      WHERE "contractId" = ${contractId}
      ORDER BY "createdAt" DESC
      LIMIT 1
    `;

    return NextResponse.json({
      ...details,
      attachedFile: attachedFile
        ? {
            id: attachedFile.id,
            name: attachedFile.name,
            url: attachedFile.fileUrl,
            fileType: attachedFile.fileType,
            uploadedAt: attachedFile.createdAt,
          }
        : null,
    });
  } catch (error) {
    console.error('Failed to fetch contract details', error);
    return NextResponse.json(
      { error: getErrorMessage(error, 'Гэрээний мэдээлэл ачаалж чадсангүй.') },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ contractId: string }> },
) {
  try {
    const user = await getCurrentAppUser();
    const { contractId } = await context.params;

    await ensureConsultantTable();
    await ensureMessageReadTable();

    const [contract] = await sql/* sql */ `
      SELECT "id", "createdById"
      FROM "Contract"
      WHERE "id" = ${contractId}
      LIMIT 1
    `;

    if (!contract) {
      return NextResponse.json(
        { error: 'Гэрээ олдсонгүй.' },
        { status: 404 },
      );
    }

    if (contract.createdById !== user.id) {
      return NextResponse.json(
        { error: 'Зөвхөн гэрээ үүсгэгч устгах эрхтэй.' },
        { status: 403 },
      );
    }

    await sql.begin(async (tx) => {
      try {
        await tx/* sql */ `
          DELETE FROM "MessageRead"
          WHERE "messageId" IN (
            SELECT "id" FROM "Message" WHERE "contractId" = ${contractId}
          )
        `;
      } catch (error) {
        if (!isMissingMessageReadTableError(error)) {
          throw error;
        }
      }

      await tx/* sql */ `
        DELETE FROM "Vote"
        WHERE "pollId" IN (
          SELECT "id" FROM "Poll" WHERE "contractId" = ${contractId}
        )
      `;

      await tx/* sql */ `
        DELETE FROM "Poll"
        WHERE "contractId" = ${contractId}
      `;

      await tx/* sql */ `
        DELETE FROM "Message"
        WHERE "contractId" = ${contractId}
      `;

      await tx/* sql */ `
        DELETE FROM "ContractEdit"
        WHERE "versionId" IN (
          SELECT "id" FROM "ContractVersion" WHERE "contractId" = ${contractId}
        )
      `;

      await tx/* sql */ `
        DELETE FROM "ContractVersion"
        WHERE "contractId" = ${contractId}
      `;

      await tx/* sql */ `
        DELETE FROM "ContractFile"
        WHERE "contractId" = ${contractId}
      `;

      await tx/* sql */ `
        DELETE FROM "Verification"
        WHERE "contractId" = ${contractId}
      `;

      await tx/* sql */ `
        DELETE FROM "Signature"
        WHERE "contractId" = ${contractId}
      `;

      await tx/* sql */ `
        DELETE FROM "ContractConsultant"
        WHERE "contractId" = ${contractId}
      `;

      await tx/* sql */ `
        DELETE FROM "ContractParticipant"
        WHERE "contractId" = ${contractId}
      `;

      await tx/* sql */ `
        DELETE FROM "Contract"
        WHERE "id" = ${contractId}
      `;
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete contract', error);
    return NextResponse.json(
      { error: getErrorMessage(error, 'Гэрээ устгаж чадсангүй.') },
      { status: 500 },
    );
  }
}
