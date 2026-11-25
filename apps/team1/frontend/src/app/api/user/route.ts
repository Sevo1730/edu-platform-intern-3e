import { NextResponse } from 'next/server';

import { getCurrentAppUser } from '@/lib/current-user';
import sql from '@/lib/sql';

export async function GET() {
  const users = await sql/* sql */ `
    SELECT *
    FROM "User"
    ORDER BY "createdAt" DESC
  `;

  return NextResponse.json(users);
}

export async function POST() {
  try {
    const user = await getCurrentAppUser();

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error && error.message === 'Unauthorized'
            ? 'Unauthorized'
            : 'Хэрэглэгчийн мэдээлэл хадгалж чадсангүй.',
      },
      {
        status:
          error instanceof Error && error.message === 'Unauthorized' ? 401 : 500,
      },
    );
  }
}
