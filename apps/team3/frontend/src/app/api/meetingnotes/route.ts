import prisma from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// [API] POST /api/meetingnotes — upsert transcript + summarization (plain strings)
export async function POST(req: NextRequest) {
  try {
    // [API] Read JSON payload: { bookingId, transcript, summarization }
    const body = await req.json().catch(() => ({}));
    const { bookingId, transcript, summarization } = body ?? {};

    if (!bookingId || typeof bookingId !== 'string') {
      return NextResponse.json({ error: 'bookingId is required' }, { status: 400 });
    }

    const transcriptStr =
      typeof transcript === 'string' && transcript.length > 0 ? transcript : null;
    const summaryStr =
      typeof summarization === 'string' && summarization.length > 0
        ? summarization
        : null;

    const note = await prisma.meetingNote.upsert({
      where: { booking_id: bookingId },
      // Only overwrite fields that were actually provided (don't wipe an existing
      // summary when the caller is only saving a transcript).
      update: {
        ...(transcriptStr !== null ? { transcript: transcriptStr } : {}),
        ...(summaryStr !== null ? { summarization: summaryStr } : {}),
      },
      create: {
        booking_id: bookingId,
        transcript: transcriptStr,
        summarization: summaryStr,
      },
    });

    // [API] Respond with saved note
    return NextResponse.json({ note });
  } catch (e) {
    console.error('POST /api/meetingnotes error:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Failed to save meeting note' },
      { status: 500 },
    );
  }
}

// [API] GET /api/meetingnotes?bookingId=xxx — fetch note for booking
export async function GET(req: NextRequest) {
  try {
    // [API] Read bookingId from query string (GET has no body)
    const bookingId = req.nextUrl.searchParams.get('bookingId');
    if (!bookingId) {
      return NextResponse.json({ error: 'bookingId is required' }, { status: 400 });
    }

    const note = await prisma.meetingNote.findUnique({
      where: { booking_id: bookingId },
    });

    // [API] Respond with { note } — null if not found (client treats as "no notes yet")
    return NextResponse.json({ note: note ?? null });
  } catch (e) {
    console.error('GET /api/meetingnotes error:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Failed to fetch meeting notes' },
      { status: 500 },
    );
  }
}
