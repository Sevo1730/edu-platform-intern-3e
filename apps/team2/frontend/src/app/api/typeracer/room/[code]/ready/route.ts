import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pusherServer, CHANNEL, EVENTS } from '@/lib/pusher';

// POST /api/typeracer/room/[code]/ready
export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const { guestToken, isReady } = await req.json();

    const session = await prisma.gameSession.findUnique({
      where: { inviteCode: code.toUpperCase() },
      include: { players: true },
    });

    if (!session) return NextResponse.json({ error: 'Room not found' }, { status: 404 });

    await prisma.sessionPlayer.updateMany({
      where: { sessionId: session.id, guestToken },
      data: { isReady },
    });

    const updated = await prisma.gameSession.findUnique({
      where: { id: session.id },
      include: { players: true },
    });

    const players = updated!.players.map((p) => ({
      guestToken: p.guestToken,
      name: p.guestName,
      isReady: p.isReady,
    }));

    await pusherServer.trigger(CHANNEL(session.inviteCode), EVENTS.PLAYER_READY, {
      guestToken,
      isReady,
      players,
    });

    // Бүгд ready болсон бол тоглоом эхлүүл
    const allReady = updated!.players.length >= 2 && updated!.players.every((p) => p.isReady);
    if (allReady) {
      await prisma.gameSession.update({
        where: { id: session.id },
        data: { status: 'ACTIVE', startedAt: new Date() },
      });

      await pusherServer.trigger(CHANNEL(session.inviteCode), EVENTS.GAME_STARTED, {
        wordSource: session.wordSource,
        players,
      });
    }

    return NextResponse.json({ ok: true, allReady });
  } catch (e: any) {
    console.error('[room/ready]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
