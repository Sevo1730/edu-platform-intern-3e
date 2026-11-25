import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/game3/room/[code] — өрөөний мэдээлэл авах
export async function GET(_req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const session = await prisma.gameSession.findUnique({
      where: { inviteCode: code.toUpperCase() },
      include: { players: true },
    });
    if (!session) return NextResponse.json({ error: 'Room not found' }, { status: 404 });

    return NextResponse.json({
      inviteCode: session.inviteCode,
      status: session.status,
      players: session.players.map(p => ({ guestToken: p.guestToken, name: p.guestName })),
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
