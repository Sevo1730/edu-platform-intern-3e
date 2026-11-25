import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: 'Нэвтрээгүй байна' }, { status: 401 });
  }

  const employee = await prisma.employee.findUnique({
    where: { clerkId: userId },
    select: { company_id: true },
  });

  if (!employee?.company_id) {
    return NextResponse.json({ joinCode: null });
  }

  const company = await prisma.company.findUnique({
    where: { id: employee.company_id },
    select: { joinCode: true },
  });

  return NextResponse.json({ joinCode: company?.joinCode ?? null });
}