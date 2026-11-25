import { NextResponse } from 'next/server';

import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        createdContracts: true,
        signatures: true,
      },
    });

    type UserRow = (typeof users)[number];

    const totalUsers = users.length;

    const totalCreatedContracts = users.reduce(
      (sum: number, u: UserRow) => sum + u.createdContracts.length,
      0,
    );

    const totalSignedContracts = users.reduce(
      (sum: number, u: UserRow) => sum + u.signatures.length,
      0,
    );

    return NextResponse.json({
      totalUsers,
      totalCreatedContracts,
      totalSignedContracts,
    });
  } catch {
    return NextResponse.json(
      { error: 'Stats авахад алдаа гарлаа' },
      { status: 500 },
    );
  }
}
