import { NextResponse } from 'next/server';
import { isPrismaSchemaDriftError, prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const tasks = await prisma.dailyTask.findMany({
      where: {
        userId: user.id,
        assignedAt: { gte: todayStart },
      },
      include: { template: true },
    });

    return NextResponse.json(
      tasks.map((t) => ({
        id: t.id,
        gameId: t.template.gameId,
        title: t.template.title,
        description: t.template.description,
        icon: t.template.icon,
        difficulty: t.template.difficulty,
        condition: t.template.condition,
        xpReward: t.template.xpReward,
        coinReward: t.template.coinReward,
        completed: t.completed,
        progress: t.progress,
        maxProgress: t.template.target,
        expiresAt: t.expiresAt,
      })),
    );
  } catch (error) {
    if (isPrismaSchemaDriftError(error)) {
      return NextResponse.json([]);
    }

    throw error;
  }
}
