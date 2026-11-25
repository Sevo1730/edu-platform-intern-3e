import { NextResponse } from 'next/server';

import {
  createUniqueJoinCode,
  ensureJoinCodeExpiryColumn,
  getContractRoomDetails,
} from '@/lib/contract-room';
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
    await ensureJoinCodeExpiryColumn();
    const details = await getContractRoomDetails(contractId, user.id);

    if (!details) {
      return NextResponse.json(
        { error: 'Гэрээ олдсонгүй.' },
        { status: 404 },
      );
    }

    if (!details.canManage) {
      return NextResponse.json(
        { error: 'Зөвхөн гэрээ үүсгэгч кодыг шинэчилнэ.' },
        { status: 403 },
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      joinCode?: string;
    };
    const requestedJoinCode = String(body.joinCode ?? '')
      .trim()
      .toUpperCase();

    const joinCode =
      requestedJoinCode.length === 6
        ? await createUniqueJoinCode(requestedJoinCode)
        : await createUniqueJoinCode();
    const [updatedContract] = await sql/* sql */ `
      UPDATE "Contract"
      SET
        "joinCode" = ${joinCode},
        "joinCodeExpiresAt" = NOW() + INTERVAL '5 minutes',
        "updatedAt" = NOW()
      WHERE "id" = ${contractId}
      RETURNING "id", "joinCode", "joinCodeExpiresAt"
    `;

    if (!updatedContract) {
      return NextResponse.json(
        { error: 'Нэгдэх код хадгалж чадсангүй.' },
        { status: 500 },
      );
    }

    return NextResponse.json({
      contractId: updatedContract.id,
      joinCode: updatedContract.joinCode,
      joinCodeExpiresAt: updatedContract.joinCodeExpiresAt
        ? new Date(updatedContract.joinCodeExpiresAt).toISOString()
        : null,
    });
  } catch (error) {
    console.error('Failed to update join code', error);
    return NextResponse.json(
      { error: getErrorMessage(error, 'Нэгдэх код шинэчилж чадсангүй.') },
      { status: 500 },
    );
  }
}
