import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import Ably from 'ably';
import prisma from '@/lib/prisma';

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(req: Request, { params }: RouteContext) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: bookingId } = await params;
    const body = await req.json().catch(() => null);
    const employeeIds: string[] = Array.isArray(body?.employeeIds)
      ? body.employeeIds
      : [];

    if (employeeIds.length === 0) {
      return NextResponse.json(
        { error: 'employeeIds is required' },
        { status: 400 },
      );
    }

    const currentEmployee = await prisma.employee.findUnique({
      where: { clerkId: userId },
    });

    if (!currentEmployee) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 },
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        employee: true,
        room: true,
        company: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (booking.company_id !== currentEmployee.company_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const recipients = await prisma.employee.findMany({
      where: {
        id: { in: employeeIds },
        company_id: booking.company_id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    const start = new Date(booking.startDate).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const end = new Date(booking.endDate).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const creatorName = booking.employee?.name?.trim() || 'Unknown user';

    const creatorLabel =
      booking.employee?.role === 'admin'
        ? `${creatorName} (Admin)`
        : creatorName;

    const invitationTitle = 'Meeting invitation';
    const invitationMessage = `${creatorLabel} invited you to ${booking.room.name} • ${start} - ${end}`;

    const ownerTitle = `${creatorLabel} created a booking`;
    const ownerMessage = `${booking.room.name} • ${start} - ${end}`;

    const ably = new Ably.Rest(process.env.ABLY_API_KEY!);

    const createdNotifications = await prisma.$transaction([
      ...recipients.map((recipient) =>
        prisma.notification.create({
          data: {
            title: invitationTitle,
            message: invitationMessage,
            employee_id: recipient.id,
            booking_id: booking.id,
          },
        }),
      ),
      prisma.notification.create({
        data: {
          title: ownerTitle,
          message: ownerMessage,
          employee_id: booking.employee_id,
          booking_id: booking.id,
        },
      }),
    ]);

    const employeeNotifications = createdNotifications.slice(
      0,
      recipients.length,
    );
    const ownerNotification =
      createdNotifications[createdNotifications.length - 1];

    await Promise.all([
      ...employeeNotifications.map((notif, index) => {
        const recipient = recipients[index];
        const channelName = `company:${booking.company_id}:employee:${recipient.id}`;

        return ably.channels.get(channelName).publish('notification:new', {
          id: notif.id,
          title: notif.title,
          message: notif.message,
          is_read: notif.is_read,
          created_at: notif.created_at,
          booking_id: notif.booking_id,
          employee_id: notif.employee_id,
        });
      }),
      ably.channels
        .get(`company:${booking.company_id}:employee:${booking.employee_id}`)
        .publish('notification:new', {
          id: ownerNotification.id,
          title: ownerNotification.title,
          message: ownerNotification.message,
          is_read: ownerNotification.is_read,
          created_at: ownerNotification.created_at,
          booking_id: ownerNotification.booking_id,
          employee_id: ownerNotification.employee_id,
        }),
    ]);

    return NextResponse.json({
      success: true,
      notifications: createdNotifications,
    });
  } catch (error) {
    console.error('POST /api/bookings/[id]/notif error:', error);

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}

export async function DELETE(req: Request, { params }: RouteContext) {
  try {
    const { id } = await params;

    await prisma.notification.deleteMany({
      where: { booking_id: id },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Failed to delete participants' },
      { status: 500 },
    );
  }
}
