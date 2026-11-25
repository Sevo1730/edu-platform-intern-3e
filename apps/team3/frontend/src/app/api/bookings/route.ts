import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const employee = await prisma.employee.findUnique({
      where: { clerkId: userId },
      select: { id: true, company_id: true },
    });

    if (!employee) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 },
      );
    }

    const { title, description, startDate, endDate, room_id } =
      await req.json();
    const room = await prisma.room.findUnique({
      where: { id: room_id },
      select: { id: true, is_active: true, company_id: true },
    });

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    if (!room.is_active) {
      return NextResponse.json({ error: 'Room is inactive' }, { status: 400 });
    }

    if (room.company_id !== employee.company_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (!title || !startDate || !endDate || !room_id) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    const diff = (end.getTime() - start.getTime()) / 60000;
    if (diff % 15 !== 0) {
      return NextResponse.json(
        { error: 'Must be 15 min interval' },
        { status: 400 },
      );
    }

    const workStart = new Date(start);
    workStart.setHours(9, 0, 0, 0);

    const workEnd = new Date(start);
    workEnd.setHours(20, 0, 0, 0);

    if (start < workStart || end > workEnd) {
      return NextResponse.json(
        { error: 'Outside working hours' },
        { status: 400 },
      );
    }

    if (start < new Date()) {
      return NextResponse.json(
        { error: 'Cannot book past time' },
        { status: 400 },
      );
    }

    const overlap = await prisma.booking.findFirst({
      where: {
        room_id,
        AND: [{ startDate: { lt: end } }, { endDate: { gt: start } }],
      },
    });

    if (overlap) {
      return NextResponse.json(
        { error: 'Room already booked' },
        { status: 409 },
      );
    }

    const booking = await prisma.booking.create({
      data: {
        title,
        description,
        startDate: start,
        endDate: end,
        room_id,
        employee_id: employee.id,
        company_id: employee.company_id,
      },
    });

    return NextResponse.json(booking);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Booking failed' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json([]);

    const employee = await prisma.employee.findUnique({
      where: { clerkId: userId },
      select: { id: true, company_id: true },
    });

    if (!employee) return NextResponse.json([]);

    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const date = searchParams.get('date');

    let where: any = {
      company_id: employee.company_id,
      OR: [
        { employee_id: employee.id },
        {
          notifications: {
            some: {
              employee_id: employee.id,
            },
          },
        },
      ],
    };

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);

      const end = new Date(date);
      end.setHours(23, 59, 59, 999);

      where = {
        ...where,
        AND: [{ startDate: { gte: start } }, { startDate: { lte: end } }],
      };
    }

    if (type === 'today') {
      const start = new Date();
      start.setHours(0, 0, 0, 0);

      const end = new Date();
      end.setHours(23, 59, 59, 999);

      where = {
        ...where,
        AND: [{ startDate: { gte: start } }, { startDate: { lte: end } }],
      };
    }

    if (type === 'upcoming') {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      where = {
        ...where,
        startDate: { gte: tomorrow },
      };
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        room: true,
        employee: true,
        notifications: {
          include: { employee: true },
        },
      },
      orderBy: { startDate: 'asc' },
    });

    return NextResponse.json(
      bookings.map((b) => {
        const myNotification = b.notifications.find(
          (n) => n.employee_id === employee.id,
        );

        let myStatus = 'pending';

        if (myNotification?.title === 'Accepted') {
          myStatus = 'accepted';
        } else if (myNotification?.title === 'Declined') {
          myStatus = 'declined';
        }

        return {
          id: b.id,
          title: b.title,
          startDate: b.startDate,
          endDate: b.endDate,
          description: b.description,
          room: b.room,
          employee: b.employee,
          employees: b.notifications.map((n) => n.employee),

          // current user-d hamaarah notification
          notificationId: myNotification?.id ?? null,
          status: myNotification ? myStatus : (b.status ?? 'pending'),
        };
      }),
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 },
    );
  }
}
