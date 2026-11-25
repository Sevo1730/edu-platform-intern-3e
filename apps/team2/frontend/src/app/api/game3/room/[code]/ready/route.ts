import { NextRequest, NextResponse } from 'next/server';
import { pusherServer, G3_CHANNEL, G3_EVENTS } from '@/lib/pusher';

// POST /api/game3/room/[code]/ready — guest тоглоход бэлэн болсон
export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const { guestToken } = await req.json();

    await pusherServer.trigger(G3_CHANNEL(code.toUpperCase()), G3_EVENTS.PLAYER_READY, {
      guestToken,
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error('[game3/room/ready]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
