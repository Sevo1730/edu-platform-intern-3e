import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { supabase } from '@/lib/supabaseClient';
import { NextRequest, NextResponse } from 'next/server';

const BUCKET = 'audiorecords';

// [API] POST /api/recordings — accepts multipart form (audio, duration, booking_id).
//   Stores audio in Supabase storage and saves a row in the `recordings` table.
//   `audio_url` holds the object PATH inside the bucket (not a full URL) so the
//   signed-url endpoint can resolve it cleanly later.
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // [API] Read multipart form payload
    const formData = await req.formData();
    const audioFile = formData.get('audio');
    const duration = Number(formData.get('duration'));
    const bookingId = formData.get('booking_id') as string | null;

    if (!(audioFile instanceof File)) {
      return NextResponse.json(
        { error: 'Missing or invalid "audio" field in form data' },
        { status: 400 },
      );
    }
    if (!Number.isFinite(duration) || duration <= 0) {
      return NextResponse.json(
        { error: 'Missing or invalid "duration" field' },
        { status: 400 },
      );
    }

    const objectPath = `${userId}/${Date.now()}.webm`;

    // [API] Upload raw audio bytes to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(objectPath, audioFile, {
        contentType: audioFile.type || 'audio/webm',
        upsert: false,
      });

    if (uploadError) {
      console.error('Supabase upload error:', uploadError);
      return NextResponse.json({ error: 'Failed to upload audio' }, { status: 500 });
    }

    // Save only the bucket-relative path; full URLs are resolved on demand via
    // /api/recordings/signed-url.
    const recording = await prisma.recording.create({
      data: {
        user: userId,
        audio_url: objectPath,
        duration: Math.round(duration),
        ...(bookingId ? { booking: { connect: { id: bookingId } } } : {}),
      },
    });

    // [API] Respond with created recording row
    return NextResponse.json({ recording }, { status: 201 });
  } catch (error) {
    console.error('POST /api/recordings error:', error);
    return NextResponse.json(
      {
        error: 'Failed to save recording',
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}

// [API] GET /api/recordings — list recordings for the signed-in user
export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const recordings = await prisma.recording.findMany({
      where: { user: userId },
      include: {
        booking: {
          select: {
            id: true,
            title: true,
            startDate: true,
            endDate: true,
            room: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // [API] Respond with { recordings: [...] }
    return NextResponse.json({ recordings });
  } catch (e) {
    console.error('GET /api/recordings error:', e);
    return NextResponse.json(
      {
        error: 'Failed to fetch recordings',
        detail: e instanceof Error ? e.message : String(e),
      },
      { status: 500 },
    );
  }
}
