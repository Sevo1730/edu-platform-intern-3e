import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/typeracer/room/[code] — өрөөний мэдээлэл авах
export async function GET(_req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const session = await prisma.gameSession.findUnique({
      where: { inviteCode: code.toUpperCase() },
      include: { players: true },
    });

    if (!session) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    return NextResponse.json({
      inviteCode: session.inviteCode,
      sessionId: session.id,
      status: session.status,
      wordSource: session.wordSource,
      maxPlayers: session.maxPlayers,
      players: session.players.map((p) => ({
        guestToken: p.guestToken,
        name: p.guestName,
        isReady: p.isReady,
        wpm: p.wpm,
        accuracy: p.accuracy,
        rank: p.rank,
      })),
    });
  } catch (e: any) {
    console.error('[room/get]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
