import { NextRequest, NextResponse } from 'next/server';
import { pusherServer, CHANNEL, EVENTS } from '@/lib/pusher';

// POST /api/typeracer/room/[code]/progress — DB бичихгүй, зөвхөн Pusher
export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const { guestToken, wordIndex, wpm } = await req.json();

    await pusherServer.trigger(CHANNEL(code.toUpperCase()), EVENTS.PLAYER_PROGRESS, {
      guestToken,
      wordIndex,
      wpm,
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error('[room/progress]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
