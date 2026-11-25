import { auth, currentUser } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { userId } = await auth();
  const user = await currentUser();

  const { name, adminName } = await req.json();

  if (!userId) {
    return NextResponse.json({ error: 'Нэвтрээгүй байна' }, { status: 401 });
  }

  if (!name?.trim()) {
    return NextResponse.json(
      { error: 'Company name is required' },
      { status: 400 }
    );
  }

  if (!adminName?.trim()) {
    return NextResponse.json(
      { error: 'Admin name is required' },
      { status: 400 }
    );
  }

  const company = await prisma.company.create({
    data: { name: name.trim() },
  });

  const employee = await prisma.employee.create({
    data: {
      clerkId: userId,
      email: user?.emailAddresses?.[0]?.emailAddress ?? '',
      name: adminName.trim(),
      role: 'admin',
      company_id: company.id,
    },
  });

  return NextResponse.json({ company, employee });
}
