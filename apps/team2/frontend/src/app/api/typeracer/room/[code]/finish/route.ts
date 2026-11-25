import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pusherServer, CHANNEL, EVENTS } from '@/lib/pusher';
import { recordSessionMemberStats } from '@/lib/member-stats';

// POST /api/typeracer/room/[code]/finish
export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const { guestToken, wpm, accuracy, timeSpend } = await req.json();

    const session = await prisma.gameSession.findUnique({
      where: { inviteCode: code.toUpperCase() },
      include: { players: true },
    });

    if (!session) return NextResponse.json({ error: 'Room not found' }, { status: 404 });

    const finishedCount = session.players.filter((p) => p.wpm !== null).length;
    const rank = finishedCount + 1;

    await prisma.sessionPlayer.updateMany({
      where: { sessionId: session.id, guestToken },
      data: { wpm, accuracy, rank },
    });

    // Game1Stats шинэчлэх — userId байвал
    const player = session.players.find((p) => p.guestToken === guestToken);
    if (player?.userId) {
      const existing = await prisma.game1Stats.findUnique({ where: { userId: player.userId } });
      await prisma.game1Stats.upsert({
        where: { userId: player.userId },
        create: {
          userId: player.userId,
          timeSpend: Math.max(timeSpend ?? 0, 0),
          racesCompleted: 1,
          racesWon: rank === 1 ? 1 : 0,
          bestWpm: wpm ?? 0,
        },
        update: {
          timeSpend: { increment: Math.max(timeSpend ?? 0, 0) },
          racesCompleted: { increment: 1 },
          racesWon: rank === 1 ? { increment: 1 } : undefined,
          bestWpm: (wpm ?? 0) > (existing?.bestWpm ?? 0) ? wpm : undefined,
        },
      });
    }

    await pusherServer.trigger(CHANNEL(session.inviteCode), EVENTS.PLAYER_FINISHED, {
      guestToken,
      wpm,
      accuracy,
      rank,
    });

    const updated = await prisma.gameSession.findUnique({
      where: { id: session.id },
      include: { players: true },
    });

    const allDone = updated!.players.every((p) => p.wpm !== null);
    let finalPlayers:
      | {
          guestToken: string;
          name: string | null;
          wpm: number | null;
          accuracy: number | null;
          rank: number | null;
        }[]
      | null = null;

    if (allDone) {
      finalPlayers = [...updated!.players]
        .sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99))
        .map((p) => ({
          guestToken: p.guestToken,
          name: p.guestName,
          wpm: p.wpm,
          accuracy: p.accuracy,
          rank: p.rank,
        }));

      const finalized = await prisma.gameSession.updateMany({
        where: { id: session.id, status: { not: 'FINISHED' } },
        data: { status: 'FINISHED', endedAt: new Date() },
      });

      if (finalized.count > 0) {
        await recordSessionMemberStats({
          sessionId: session.id,
          gameId: 'typeracer',
          winnerUserId: updated!.players.find((p) => p.rank === 1)?.userId ?? null,
        });

        await pusherServer.trigger(CHANNEL(session.inviteCode), EVENTS.GAME_ENDED, {
          players: finalPlayers,
        });
      }
    }

    return NextResponse.json({ ok: true, rank, finished: allDone, players: finalPlayers });
  } catch (e: any) {
    console.error('[room/finish]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
