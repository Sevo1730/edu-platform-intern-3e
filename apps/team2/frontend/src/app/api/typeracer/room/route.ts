import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pusherServer, CHANNEL, EVENTS } from '@/lib/pusher';
import { getCurrentDbUser } from '@/lib/auth';

function genCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// POST /api/typeracer/room — өрөө үүсгэх
export async function POST(req: NextRequest) {
  try {
    const { playerName, guestToken, wordSource = 'mn_proverb' } = await req.json();

    if (!playerName || !guestToken) {
      return NextResponse.json({ error: 'playerName and guestToken required' }, { status: 400 });
    }

    const dbUser = await getCurrentDbUser();

    let inviteCode = genCode();
    let exists = await prisma.gameSession.findUnique({ where: { inviteCode } });
    while (exists) {
      inviteCode = genCode();
      exists = await prisma.gameSession.findUnique({ where: { inviteCode } });
    }

    const session = await prisma.gameSession.create({
      data: {
        inviteCode,
        gameType: 'TYPERACER',
        status: 'WAITING',
        wordSource,
        maxPlayers: 5,
        players: {
          create: {
            guestName: playerName,
            guestToken,
            isReady: false,
            ...(dbUser ? { userId: dbUser.id } : {}),
          },
        },
      },
      include: { players: true },
    });

    await pusherServer.trigger(CHANNEL(inviteCode), EVENTS.PLAYER_JOINED, {
      guestToken,
      playerName,
      players: session.players.map((p) => ({
        guestToken: p.guestToken,
        name: p.guestName,
        isReady: p.isReady,
      })),
    });

    return NextResponse.json({ inviteCode, sessionId: session.id });
  } catch (e: any) {
    console.error('[room/create]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
