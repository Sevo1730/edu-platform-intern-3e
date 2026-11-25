import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pusherServer, G3_CHANNEL, G3_EVENTS } from '@/lib/pusher';

// POST /api/game3/room/[code]/start — host тоглоомыг эхлүүлэх
export async function POST(_req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const session = await prisma.gameSession.findUnique({
      where: { inviteCode: code.toUpperCase() },
      include: { players: true },
    });
    if (!session) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    if (session.status !== 'WAITING') return NextResponse.json({ error: 'Already started' }, { status: 400 });

    await prisma.gameSession.update({
      where: { id: session.id },
      data: { status: 'ACTIVE', startedAt: new Date() },
    });

    await pusherServer.trigger(G3_CHANNEL(session.inviteCode), G3_EVENTS.GAME_STARTED, {
      players: session.players.map(p => ({ guestToken: p.guestToken, name: p.guestName })),
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error('[game3/room/start]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
