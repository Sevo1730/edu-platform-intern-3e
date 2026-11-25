import { NextResponse } from 'next/server';

import {
  ensureConsultantTable,
  ensureJoinCodeExpiryColumn,
  findContractByJoinCode,
} from '@/lib/contract-room';
import { getCurrentAppUser } from '@/lib/current-user';
import sql from '@/lib/sql';

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

function normalizeJoinCode(value: unknown) {
  return String(value ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentAppUser();
    const body = await request.json();
    const joinCode = normalizeJoinCode(body?.joinCode);
    const requestedRole =
      body?.role === 'consultant' ? 'consultant' : 'participant';

    await ensureConsultantTable();
    await ensureJoinCodeExpiryColumn();

    if (joinCode.length !== 6) {
      return NextResponse.json(
        { error: '6 тэмдэгтийн код оруулна уу.' },
        { status: 400 },
      );
    }

    const { contract, ambiguous } = await findContractByJoinCode(joinCode);

    if (ambiguous) {
      return NextResponse.json(
        {
          error:
            'Код тодорхойгүй байна. Кодоо copy/paste хийгээд дахин оролдоно уу.',
        },
        { status: 409 },
      );
    }

    if (!contract) {
      return NextResponse.json(
        { error: 'Ийм кодтой гэрээ олдсонгүй.' },
        { status: 404 },
      );
    }

    if (!contract.joinCodeActive) {
      return NextResponse.json(
        { error: 'Энэ нэгдэх кодын хугацаа дууссан байна. Шинэ код авна уу.' },
        { status: 410 },
      );
    }

    const officialParticipants = await sql/* sql */ `
      SELECT "userId", "role"
      FROM "ContractParticipant"
      WHERE "contractId" = ${contract.id}
    `;

    const consultants = await sql/* sql */ `
      SELECT "userId"
      FROM "ContractConsultant"
      WHERE "contractId" = ${contract.id}
    `;

    const existingOfficial = officialParticipants.find(
      (participant) => participant.userId === user.id,
    );
    const existingConsultant = consultants.find(
      (consultant) => consultant.userId === user.id,
    );

    if (existingOfficial || existingConsultant) {
      return NextResponse.json({
        error:
          existingOfficial
            ? 'Та энэ гэрээнд энэ аккаунтаар аль хэдийн нэгдсэн байна. Шинэ оролцогч нэмэх бол өөр хэрэглэгчээр нэвтэрнэ үү.'
            : 'Та энэ гэрээнд зөвлөхөөр аль хэдийн нэгдсэн байна. Өөр эрхээр нэгдэх бол өөр хэрэглэгчээр нэвтэрнэ үү.',
      }, { status: 409 });
    }

    if (requestedRole === 'participant') {
      const mainParticipantsCount = officialParticipants.filter(
        (participant) => participant.role === 'MEMBER',
      ).length;

      if (mainParticipantsCount >= 3) {
        return NextResponse.json(
          { error: 'Үүсгэгчээс бусад 3 үндсэн оролцогчийн тоо дүүрсэн байна.' },
          { status: 409 },
        );
      }

      await sql/* sql */ `
        INSERT INTO "ContractParticipant" ("id", "contractId", "userId", "role", "joinedAt")
        VALUES (${crypto.randomUUID()}, ${contract.id}, ${user.id}, ${'MEMBER'}, NOW())
      `;
    } else {
      await sql/* sql */ `
        INSERT INTO "ContractConsultant" ("id", "contractId", "userId", "joinedAt")
        VALUES (${crypto.randomUUID()}, ${contract.id}, ${user.id}, NOW())
      `;
    }

    return NextResponse.json({
      id: contract.id,
      joinCode: contract.joinCode,
      joinedAs: requestedRole,
    });
  } catch (error) {
    console.error('Failed to join contract', error);
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Эхлээд өөр хэрэглэгчээр нэвтэрч байж гэрээнд нэгдэнэ үү.' },
        { status: 401 },
      );
    }
    return NextResponse.json(
      { error: getErrorMessage(error, 'Гэрээнд нэгдэж чадсангүй.') },
      { status: 500 },
    );
  }
}
