import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pusherServer, G3_CHANNEL, G3_EVENTS } from '@/lib/pusher';
import { recordSessionMemberStats } from '@/lib/member-stats';

// POST /api/game3/room/[code]/dead — тоглогч obstacle-д мөргөсөн
export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const { guestToken, score } = await req.json();

    const session = await prisma.gameSession.findUnique({
      where: { inviteCode: code.toUpperCase() },
      include: { players: true },
    });
    if (!session) return NextResponse.json({ error: 'Room not found' }, { status: 404 });

    // Mark this player dead (finishTime = score)
    await prisma.sessionPlayer.updateMany({
      where: { sessionId: session.id, guestToken },
      data: { finishTime: score },
    });

    const updated = await prisma.gameSession.findUnique({
      where: { id: session.id },
      include: { players: true },
    });

    const alivePlayers = updated!.players.filter(p => p.finishTime === null);
    const deadPlayers  = updated!.players.filter(p => p.finishTime !== null);

    await pusherServer.trigger(G3_CHANNEL(session.inviteCode), G3_EVENTS.PLAYER_DEAD, {
      guestToken,
      score,
      alivePlayers: alivePlayers.map(p => ({ guestToken: p.guestToken, name: p.guestName })),
    });

    // Game ends when ≤1 player alive
    if (alivePlayers.length <= 1) {
      let winnerToken: string;
      let winnerName: string | null;
      let winnerUserId: string | null;

      if (alivePlayers.length === 1) {
        // Last one standing wins
        winnerToken = alivePlayers[0].guestToken;
        winnerName  = alivePlayers[0].guestName;
        winnerUserId = alivePlayers[0].userId;
      } else {
        // Everyone dead — highest score wins
        const w = deadPlayers.reduce((a, b) => (a.finishTime ?? 0) > (b.finishTime ?? 0) ? a : b);
        winnerToken = w.guestToken;
        winnerName  = w.guestName;
        winnerUserId = w.userId;
      }

      const finalized = await prisma.gameSession.updateMany({
        where: { id: session.id, status: { not: 'FINISHED' } },
        data: { status: 'FINISHED', endedAt: new Date() },
      });

      if (finalized.count > 0) {
        await recordSessionMemberStats({
          sessionId: session.id,
          gameId: 'turbo-racing',
          winnerUserId,
        });

        await pusherServer.trigger(G3_CHANNEL(session.inviteCode), G3_EVENTS.GAME_ENDED, {
          winnerToken,
          winnerName,
        });
      }
    }

    return NextResponse.json({ ok: true, alivePlayers: alivePlayers.length });
  } catch (e: any) {
    console.error('[game3/room/dead]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
