import { auth } from '@clerk/nextjs/server';
import prisma from '../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Missing booking id' },
        { status: 400 },
      );
    }

    const existing = await prisma.booking.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    await prisma.notification.deleteMany({
      where: { booking_id: id },
    });

    // 2. MeetingNote
    await prisma.meetingNote.deleteMany({
      where: { booking_id: id },
    });

    // 3. Recording
    await prisma.recording.deleteMany({
      where: { booking_id: id },
    });

    // 4. Booking
    await prisma.booking.delete({
      where: { id },
    });

    return NextResponse.json({
      message: 'Booking and related data deleted',
    });
  } catch (err) {
    console.error('DELETE booking error:', err);

    return NextResponse.json(
      { error: 'Failed to delete booking' },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;

    const { title, description, startDate, endDate, room_id, status } =
      await req.json();

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const employee = await prisma.employee.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!employee) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 },
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (booking.employee_id !== employee.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(room_id && { room_id }),
        ...(status && { status }),
      },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Failed to update booking' },
      { status: 500 },
    );
  }
}
