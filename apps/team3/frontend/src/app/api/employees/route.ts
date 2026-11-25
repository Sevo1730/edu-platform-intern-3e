import { auth, currentUser } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const clerkUser = await currentUser();

    if (!clerkUser) {
      return NextResponse.json(
        { error: 'User not found in Clerk' },
        { status: 404 },
      );
    }

    const email = clerkUser.emailAddresses.find(
      (e) => e.id === clerkUser.primaryEmailAddressId,
    )?.emailAddress;

    const name =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
      clerkUser.username ||
      'Unnamed User';

    if (!email) {
      return NextResponse.json(
        { error: 'No email found for user' },
        { status: 400 },
      );
    }

    const companyId = clerkUser.publicMetadata.companyId as string | undefined;

    if (!companyId) {
      return NextResponse.json(
        { error: 'No company assigned to this user' },
        { status: 400 },
      );
    }

    const employee = await prisma.employee.upsert({
      where: { clerkId: userId }, // requires clerkId to be unique
      update: {
        email,
        name,
      },
      create: {
        clerkId: userId,
        email,
        name,
        role: 'employee',
        company_id: companyId,
      },
    });

    return NextResponse.json({ employee }, { status: 201 });
  } catch (error) {
    console.error('POST /api/users error:', error);
    return NextResponse.json(
      { error: 'Failed to create or fetch user' },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentEmployee = await prisma.employee.findUnique({
      where: { clerkId: userId },
      select: {
        company_id: true,
        role: true,
      },
    });

    if (!currentEmployee) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 },
      );
    }

    const employees = await prisma.employee.findMany({
      where: {
        company_id: currentEmployee.company_id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        created_at: true,
        bookings: {
          select: { id: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    const users = employees.map((emp) => ({
      id: emp.id,
      name: emp.name,
      email: emp.email,
      role: emp.role,
      joined: emp.created_at,
    }));

    return NextResponse.json({ users });
  } catch (error) {
    console.error('GET /api/users error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 },
    );
  }
}
