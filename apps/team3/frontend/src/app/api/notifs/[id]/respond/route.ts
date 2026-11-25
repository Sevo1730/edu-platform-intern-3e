import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import Ably from 'ably';
import prisma from '@/lib/prisma';

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(req: Request, { params }: RouteContext) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const action = body?.action;

    if (action !== 'accept' && action !== 'decline') {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const { id } = await params;

    const currentEmployee = await prisma.employee.findUnique({
      where: { clerkId: userId },
    });

    if (!currentEmployee) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    const notification = await prisma.notification.findUnique({
      where: { id },
      include: {
        booking: {
          include: {
            employee: true,
            room: true,
          },
        },
      },
    });

    if (!notification) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
    }

    if (notification.employee_id !== currentEmployee.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updatedTitle = action === 'accept' ? 'Accepted' : 'Declined';
    const updatedMessage =
      action === 'accept'
        ? `You accepted: ${notification.booking.title} • ${notification.booking.room.name}`
        : `You declined: ${notification.booking.title} • ${notification.booking.room.name}`;

    const updatedNotification = await prisma.notification.update({
      where: { id: notification.id },
      data: {
        is_read: true,
        title: updatedTitle,
        message: updatedMessage,
      },
    });

    const ownerTitle =
      action === 'accept'
        ? `${currentEmployee.name || currentEmployee.email} accepted the invitation`
        : `${currentEmployee.name || currentEmployee.email} declined the invitation`;

    const ownerMessage = `${notification.booking.room.name} • ${notification.booking.title}`;

    const ownerNotification = await prisma.notification.create({
      data: {
        title: ownerTitle,
        message: ownerMessage,
        employee_id: notification.booking.employee_id,
        booking_id: notification.booking.id,
      },
    });

    const ably = new Ably.Rest(process.env.ABLY_API_KEY!);

    const ownerChannelName = `company:${notification.booking.company_id}:employee:${notification.booking.employee_id}`;
    const currentUserChannelName = `company:${notification.booking.company_id}:employee:${currentEmployee.id}`;

    await Promise.all([
      ably.channels.get(ownerChannelName).publish('notification:new', {
        id: ownerNotification.id,
        title: ownerNotification.title,
        message: ownerNotification.message,
        is_read: ownerNotification.is_read,
        created_at: ownerNotification.created_at,
        booking_id: ownerNotification.booking_id,
        employee_id: ownerNotification.employee_id,
        type: 'response',
        action,
      }),
      ably.channels.get(currentUserChannelName).publish('notification:update', {
        id: updatedNotification.id,
        title: updatedNotification.title,
        message: updatedNotification.message,
        is_read: updatedNotification.is_read,
        created_at: updatedNotification.created_at,
        booking_id: updatedNotification.booking_id,
        employee_id: updatedNotification.employee_id,
        type: 'self-response',
        action,
      }),
    ]);

    return NextResponse.json({
      success: true,
      action,
      notification: updatedNotification,
    });
  } catch (error) {
    console.error('PATCH /api/notifs/[id]/respond error:', error);

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}