import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';

export async function POST(request: Request) {
  const user = await getCurrentDbUser();
  if (!user)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { timeSpend, music, zurag } = (await request.json()) as {
    timeSpend: number;
    music: string;
    zurag: string;
  };

  const XP_PER_SESSION = 10;
  const COINS_PER_SESSION = 5;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        xp: { increment: XP_PER_SESSION },
        coins: { increment: COINS_PER_SESSION },
      },
    }),
    prisma.relaxingGameStats.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        timeSpend,
        xp: XP_PER_SESSION,
        coins: COINS_PER_SESSION,
        progress: 0,
        sessionsPlayed: 1,
        music,
        zurag,
      },
      update: {
        timeSpend: { increment: timeSpend },
        xp: { increment: XP_PER_SESSION },
        coins: { increment: COINS_PER_SESSION },
        sessionsPlayed: { increment: 1 },
        music,
        zurag,
      },
    }),
  ]);

  return NextResponse.json({
    success: true,
    xpEarned: XP_PER_SESSION,
    coinsEarned: COINS_PER_SESSION,
  });
}
