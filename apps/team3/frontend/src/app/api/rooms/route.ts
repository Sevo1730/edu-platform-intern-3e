import { auth } from '@clerk/nextjs/server';
import prisma from '../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json([], { status: 401 });
    }

    const employee = await prisma.employee.findUnique({
      where: { clerkId: userId },
      select: { company_id: true },
    });

    if (!employee) {
      return NextResponse.json([], { status: 404 });
    }

    const now = new Date();

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const rooms = await prisma.room.findMany({
      where: {
        company_id: employee.company_id,
      },
      include: {
        bookings: {
          where: {
            endDate: { gt: now },
          },
          orderBy: { startDate: 'asc' },
        },
        _count: {
          select: {
            bookings: {
              where: {
                startDate: {
                  gte: startOfDay,
                  lte: endOfDay,
                },
              },
            },
          },
        },
      },
    });

    const mapped = rooms.map((room) => {
      const current = room.bookings.find(
        (b) => b.startDate <= now && b.endDate > now,
      );

      const next = room.bookings.find((b) => b.startDate > now);

      return {
        id: room.id,
        name: room.name,
        capacity: room.capacity,
        equipment: room.equipment,
        is_active: room.is_active,
        bookingsToday: room._count.bookings,
        current: current || null,
        nextAvailable: current ? current.endDate : next?.startDate || null,
        available: !current,
      };
    });

    return NextResponse.json(mapped);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Failed to fetch rooms' },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const employee = await prisma.employee.findUnique({
      where: { clerkId: userId },
      select: { company_id: true },
    });

    if (!employee) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 },
      );
    }

    const body = await req.json();
    const { name, capacity, equipment } = body;

    if (!name || !capacity) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 },
      );
    }

    const room = await prisma.room.create({
      data: {
        name: name.trim(),
        capacity: Number(capacity),
        equipment: equipment ?? [],
        company_id: employee.company_id,
        startDate: new Date(),
        endDate: new Date(),
      },
    });

    return NextResponse.json({ room });
  } catch (err) {
    console.error('POST error:', err);
    return NextResponse.json(
      { error: 'Failed to create room' },
      { status: 500 },
    );
  }
}
