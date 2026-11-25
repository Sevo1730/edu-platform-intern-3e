import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pusherServer, G3_CHANNEL, G3_EVENTS } from '@/lib/pusher';
import { getCurrentDbUser } from '@/lib/auth';

function genCode(): string {
  return (1000 + Math.floor(Math.random() * 9000)).toString();
}

// POST /api/game3/room — өрөө үүсгэх
export async function POST(req: NextRequest) {
  try {
    const { playerName, guestToken } = await req.json();
    if (!playerName || !guestToken)
      return NextResponse.json({ error: 'playerName and guestToken required' }, { status: 400 });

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
        gameType: 'RACING',
        status: 'WAITING',
        maxPlayers: 6,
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

    await pusherServer.trigger(G3_CHANNEL(inviteCode), G3_EVENTS.PLAYER_JOINED, {
      players: session.players.map(p => ({ guestToken: p.guestToken, name: p.guestName })),
    });

    return NextResponse.json({ inviteCode, sessionId: session.id });
  } catch (e: any) {
    console.error('[game3/room/create]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
