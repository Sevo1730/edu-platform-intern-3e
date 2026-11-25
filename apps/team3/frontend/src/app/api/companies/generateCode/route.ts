import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

function generateCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function POST() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: 'Нэвтрээгүй байна' }, { status: 401 });
  }

  const employee = await prisma.employee.findUnique({
    where: { clerkId: userId },
    select: { company_id: true },
  });

  if (!employee?.company_id) {
    return NextResponse.json({ error: 'Компани олдсонгүй' }, { status: 404 });
  }

  const MAX_ATTEMPTS = 10;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const joinCode = generateCode();
    try {
      const company = await prisma.company.update({
        where: { id: employee.company_id },
        data: { joinCode },
      });
      return NextResponse.json({ joinCode: company.joinCode });
    } catch (error: any) {
      if (error.code === 'P2002') continue;
      throw error;
    }
  }

  return NextResponse.json({ error: 'Код үүсгэхэд алдаа гарлаа.' }, { status: 500 });
}