import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pusherServer, CHANNEL, EVENTS } from '@/lib/pusher';

// In-memory retry votes per room
const retryVotes = new Map<string, Set<string>>();

export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const { guestToken } = await req.json();
    const upper = code.toUpperCase();

    const session = await prisma.gameSession.findUnique({
      where: { inviteCode: upper },
      include: { players: true },
    });
    if (!session) return NextResponse.json({ error: 'Room not found' }, { status: 404 });

    if (!retryVotes.has(upper)) retryVotes.set(upper, new Set());
    retryVotes.get(upper)!.add(guestToken);

    const votes = retryVotes.get(upper)!.size;
    const total = session.players.length;

    // Бүх тоглогч бэлэн болсон үед тоглоомыг дахин эхлүүлэх
    if (votes >= total) {
      retryVotes.delete(upper);

      // DB дахь тоглогчдын өгөгдлийг цэвэрлэх
      await prisma.sessionPlayer.updateMany({
        where: { sessionId: session.id },
        data: { wpm: null, accuracy: null, rank: null, isReady: false },
      });
      await prisma.gameSession.update({
        where: { id: session.id },
        data: { status: 'WAITING', endedAt: null, startedAt: null },
      });

      await pusherServer.trigger(CHANNEL(upper), EVENTS.GAME_RESTARTED, {
        wordSource: session.wordSource,
      });
    } else {
      // Хэдэн тоглогч бэлэн болсныг мэдэгдэх
      await pusherServer.trigger(CHANNEL(upper), EVENTS.RETRY_READY, {
        guestToken,
        readyCount: votes,
        totalCount: total,
      });
    }

    return NextResponse.json({ ok: true, readyCount: votes, totalCount: total });
  } catch (e: any) {
    console.error('[room/restart]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
