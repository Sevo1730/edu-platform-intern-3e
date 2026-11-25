import { NextResponse } from 'next/server';
import { isPrismaSchemaDriftError, prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: taskId } = await params;
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let task;

  try {
    task = await prisma.dailyTask.findUnique({
      where: { id: taskId },
      include: { template: true },
    });
  } catch (error) {
    if (isPrismaSchemaDriftError(error)) {
      return NextResponse.json({ error: 'Task system unavailable' });
    }

    throw error;
  }

  if (!task || task.userId !== user.id) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }
  if (task.completed) {
    return NextResponse.json({ error: 'Already completed' }, { status: 400 });
  }
  if (task.progress < task.template.target) {
    return NextResponse.json({ error: 'Task not finished yet' }, { status: 400 });
  }

  try {
    await prisma.$transaction([
      prisma.dailyTask.update({ where: { id: taskId }, data: { completed: true } }),
      prisma.user.updateMany({
        where: { id: user.id },
        data: {
          xp: { increment: task.template.xpReward },
          coins: { increment: task.template.coinReward },
        },
      }),
    ]);
  } catch (error) {
    if (isPrismaSchemaDriftError(error)) {
      return NextResponse.json({ error: 'Task system unavailable' });
    }

    throw error;
  }

  return NextResponse.json({ success: true, xpReward: task.template.xpReward, coinReward: task.template.coinReward });
}
