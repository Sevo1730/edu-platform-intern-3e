import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pusherServer, G3_CHANNEL, G3_EVENTS } from '@/lib/pusher';
import { getCurrentDbUser } from '@/lib/auth';

// POST /api/game3/room/[code]/join
export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const { playerName, guestToken } = await req.json();
    if (!playerName || !guestToken)
      return NextResponse.json({ error: 'playerName and guestToken required' }, { status: 400 });

    const dbUser = await getCurrentDbUser();

    const session = await prisma.gameSession.findUnique({
      where: { inviteCode: code.toUpperCase() },
      include: { players: true },
    });
    if (!session) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    if (session.status !== 'WAITING') return NextResponse.json({ error: 'Game already started' }, { status: 400 });
    if (session.players.length >= session.maxPlayers) return NextResponse.json({ error: 'Room is full' }, { status: 400 });

    // Already in room?
    const existing = session.players.find(p => p.guestToken === guestToken);
    if (!existing) {
      await prisma.sessionPlayer.create({
        data: {
          sessionId: session.id,
          guestName: playerName,
          guestToken,
          isReady: false,
          ...(dbUser ? { userId: dbUser.id } : {}),
        },
      });
    }

    const updated = await prisma.gameSession.findUnique({
      where: { id: session.id },
      include: { players: true },
    });

    await pusherServer.trigger(G3_CHANNEL(session.inviteCode), G3_EVENTS.PLAYER_JOINED, {
      players: updated!.players.map(p => ({ guestToken: p.guestToken, name: p.guestName })),
    });

    return NextResponse.json({ inviteCode: session.inviteCode, sessionId: session.id });
  } catch (e: any) {
    console.error('[game3/room/join]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
