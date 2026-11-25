import { NextResponse } from 'next/server';

import { syncContractStatus } from '@/lib/contract-status';
import { getCurrentAppUser } from '@/lib/current-user';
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
    const body = (await request.json()) as {
      result?: 'matched' | 'failed';
      signatureDataUrl?: string;
    };

    if (body.result !== 'matched' && body.result !== 'failed') {
      return NextResponse.json(
        { error: 'Баталгаажуулалтын төлөв буруу байна.' },
        { status: 400 },
      );
    }

    const [participant] = await sql/* sql */ `
      SELECT "id", "role"
      FROM "ContractParticipant"
      WHERE "contractId" = ${contractId} AND "userId" = ${user.id}
      LIMIT 1
    `;

    if (!participant) {
      return NextResponse.json(
        { error: 'Та энэ гэрээг баталгаажуулах эрхгүй байна.' },
        { status: 403 },
      );
    }

    await sql.begin(async (tx) => {
      await tx/* sql */ `
        INSERT INTO "Verification" (
          "id",
          "userId",
          "contractId",
          "idFrontUrl",
          "idBackUrl",
          "selfieUrl",
          "status",
          "createdAt"
        )
        VALUES (
          ${crypto.randomUUID()},
          ${user.id},
          ${contractId},
          ${'local://id-front'},
          ${'local://id-back'},
          ${'local://selfie'},
          ${body.result === 'matched' ? 'MATCHED' : 'FAILED'},
          NOW()
        )
      `;

      if (body.result === 'matched' && body.signatureDataUrl) {
        await tx/* sql */ `
          INSERT INTO "Signature" ("id", "contractId", "userId", "imageUrl", "createdAt")
          VALUES (
            ${crypto.randomUUID()},
            ${contractId},
            ${user.id},
            ${body.signatureDataUrl},
            NOW()
          )
          ON CONFLICT ("contractId", "userId")
          DO UPDATE SET "imageUrl" = EXCLUDED."imageUrl", "createdAt" = NOW()
        `;
      }

      await syncContractStatus(contractId, tx);
    });

    const status = await syncContractStatus(contractId);

    return NextResponse.json({
      contractId,
      status,
    });
  } catch (error) {
    console.error('Failed to update verification status', error);
    return NextResponse.json(
      { error: getErrorMessage(error, 'Баталгаажуулалтын төлөв хадгалагдсангүй.') },
      { status: 500 },
    );
  }
}
