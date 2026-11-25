import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';

export async function POST(request: Request) {
  const user = await getCurrentDbUser();
  if (!user)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { xpEarned, coinsEarned, score, timeSpend, won, timeMs } =
    (await request.json()) as {
      xpEarned: number;
      coinsEarned: number;
      score: number;
      timeSpend: number;
      won: boolean;
      timeMs: number;
    };

  // Fetch current bestFinishTime to decide if we should update it
  const existing = await prisma.game3Stats.findUnique({
    where: { userId: user.id },
  });
  const shouldUpdateBestTime =
    won &&
    timeMs > 0 &&
    (existing?.bestFinishTime === 0 ||
      timeMs < (existing?.bestFinishTime ?? Infinity));

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { xp: { increment: xpEarned }, coins: { increment: coinsEarned } },
    }),
    prisma.game3Stats.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        xp: xpEarned,
        coins: coinsEarned,
        timeSpend,
        progress: score,
        racesCompleted: 1,
        racesWon: won ? 1 : 0,
        bestFinishTime: won ? timeMs : 0,
      },
      update: {
        xp: { increment: xpEarned },
        coins: { increment: coinsEarned },
        timeSpend: { increment: timeSpend },
        progress: score,
        racesCompleted: { increment: 1 },
        racesWon: won ? { increment: 1 } : undefined,
        bestFinishTime: shouldUpdateBestTime ? timeMs : undefined,
      },
    }),
  ]);

  return NextResponse.json({ success: true });
}
