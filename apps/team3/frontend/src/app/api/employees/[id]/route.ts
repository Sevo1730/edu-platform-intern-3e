import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const { name, email } = await req.json();

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check current user is admin
    const current = await prisma.employee.findUnique({
      where: { clerkId: userId },
      select: { role: true, company_id: true },
    });

    if (!current || current.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Make sure target user exists in same company
    const target = await prisma.employee.findUnique({
      where: { id },
      select: { company_id: true },
    });

    if (!target || target.company_id !== current.company_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Update only name & email
    const updated = await prisma.employee.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(email && { email }),
      },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Failed to update employee' },
      { status: 500 },
    );
  }
}
export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const current = await prisma.employee.findUnique({
      where: { clerkId: userId },
      select: { id: true, role: true, company_id: true },
    });

    if (!current || current.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (current.id === id) {
      return NextResponse.json(
        { error: "You can't delete yourself" },
        { status: 400 },
      );
    }

    const target = await prisma.employee.findUnique({
      where: { id },
      select: { company_id: true },
    });

    if (!target || target.company_id !== current.company_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.employee.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Employee deleted' });
  } catch (err) {
    console.error('DELETE /api/employees/[id] error:', err);
    return NextResponse.json(
      { error: 'Failed to delete employee' },
      { status: 500 },
    );
  }
}
