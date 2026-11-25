import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';

export async function POST(request: Request) {
  const user = await getCurrentDbUser();
  if (!user)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { score, enemiesKilled, wave, timeSpend } = (await request.json()) as {
    score: number;
    enemiesKilled: number;
    wave: number;
    timeSpend: number;
  };

  // Fetch current best score to decide if we should update it
  const existing = await prisma.game2Stats.findUnique({
    where: { userId: user.id },
  });
  const shouldUpdateBestScore =
    score > 0 && (existing?.bestScore === 0 || score > (existing?.bestScore ?? 0));

  // Calculate XP and coins based on score
  const xpEarned = Math.floor(score / 100) + wave * 10;
  const coinsEarned = Math.floor(score / 200) + wave * 5;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { 
        xp: { increment: xpEarned }, 
        coins: { increment: coinsEarned } 
      },
    }),
    prisma.game2Stats.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        xp: xpEarned,
        coins: coinsEarned,
        timeSpend,
        progress: score,
        enemiesKilled,
        bestScore: score,
        gamesCompleted: 1,
      },
      update: {
        xp: { increment: xpEarned },
        coins: { increment: coinsEarned },
        timeSpend: { increment: timeSpend },
        progress: score,
        enemiesKilled: { increment: enemiesKilled },
        bestScore: shouldUpdateBestScore ? score : undefined,
        gamesCompleted: { increment: 1 },
      },
    }),
  ]);

  return NextResponse.json({ 
    success: true, 
    xpEarned,
    coinsEarned,
  });
}
