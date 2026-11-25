import prisma from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'Missing room id' }, { status: 400 });
    }

    const { name, capacity, equipment, is_active } = await req.json();

    const existingRoom = await prisma.room.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingRoom) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    const updated = await prisma.room.update({
      where: { id },
      data: {
        name,
        capacity,
        equipment,
        is_active,
      },
    });

    return NextResponse.json({ room: updated });
  } catch (err) {
    console.error('PATCH error:', err);
    return NextResponse.json(
      { error: 'Failed to update room' },
      { status: 500 },
    );
  }
}
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'Missing room id' }, { status: 400 });
    }

    // Check if room exists
    const existingRoom = await prisma.room.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingRoom) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    // 🔥 Get all bookings for this room
    const bookings = await prisma.booking.findMany({
      where: { room_id: id },
      select: { id: true },
    });

    const bookingIds = bookings.map((b) => b.id);

    // 🧨 DELETE in correct order

    if (bookingIds.length > 0) {
      // 1. Notifications
      await prisma.notification.deleteMany({
        where: {
          booking_id: { in: bookingIds },
        },
      });

      // 2. Meeting Notes
      await prisma.meetingNote.deleteMany({
        where: {
          booking_id: { in: bookingIds },
        },
      });

      // 3. Recordings
      await prisma.recording.deleteMany({
        where: {
          booking_id: { in: bookingIds },
        },
      });

      // 4. Bookings
      await prisma.booking.deleteMany({
        where: {
          id: { in: bookingIds },
        },
      });
    }

    // 5. Finally delete room
    await prisma.room.delete({
      where: { id },
    });

    return NextResponse.json({
      message: 'Room and all related data deleted successfully',
    });
  } catch (err) {
    console.error('DELETE error:', err);

    return NextResponse.json(
      { error: 'Failed to delete room' },
      { status: 500 },
    );
  }
}
