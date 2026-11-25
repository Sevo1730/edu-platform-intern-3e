import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId) {
      return NextResponse.json({ error: 'Нэвтрээгүй байна' }, { status: 401 });
    }

    const { joinCode, name } = await req.json();

    if (!joinCode) {
      return NextResponse.json({ error: 'Код оруулна уу' }, { status: 400 });
    }

    if (!name?.trim()) {
      return NextResponse.json({ error: 'Нэр оруулна уу' }, { status: 400 });
    }

    const company = await prisma.company.findFirst({
      where: { joinCode },
    });

    if (!company) {
      return NextResponse.json({ error: 'Код буруу байна' }, { status: 404 });
    }

    const email = user?.emailAddresses?.[0]?.emailAddress ?? '';

    const existing = await prisma.employee.findUnique({
      where: { email },
    });

    if (existing) {
      return NextResponse.json({ employee: existing, company });
    }

    const employee = await prisma.employee.create({
      data: {
        clerkId: userId,
        email,
        name: name.trim(),
        role: 'employee',
        company_id: company.id,
      },
    });

    return NextResponse.json({ employee, company });
  } catch (error: any) {
    console.error('Join error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
