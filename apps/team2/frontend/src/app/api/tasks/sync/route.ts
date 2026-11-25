import { NextResponse } from 'next/server';
import { isPrismaSchemaDriftError, prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';

async function sync() {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const tasks = await prisma.dailyTask.findMany({
      where: { userId: user.id, assignedAt: { gte: todayStart }, completed: false },
      include: { template: true },
    });

    if (tasks.length === 0) {
      return NextResponse.json({ message: 'No active tasks', updated: 0 });
    }

    // Get current game stats
    const [g1, g2, g3, relax] = await Promise.all([
      prisma.game1Stats.findUnique({ where: { userId: user.id } }),
      prisma.game2Stats.findUnique({ where: { userId: user.id } }),
      prisma.game3Stats.findUnique({ where: { userId: user.id } }),
      prisma.relaxingGameStats.findUnique({ where: { userId: user.id } }),
    ]);

    // condition + gameId → current stat value
    const getCurrentValue = (condition: string, gameId: string): number => {
      switch (condition) {
        case 'races_completed': return gameId === 'turbo-racing' ? (g3?.racesCompleted ?? 0) : (g1?.racesCompleted ?? 0);
        case 'races_won': return gameId === 'turbo-racing' ? (g3?.racesWon ?? 0) : (g1?.racesWon ?? 0);
        case 'best_wpm': return g1?.bestWpm ?? 0;
        case 'enemies_killed': return g2?.enemiesKilled ?? 0;
        case 'best_score': return g2?.bestScore ?? 0;
        case 'games_completed': return g2?.gamesCompleted ?? 0;
        case 'best_finish_time': return g3?.bestFinishTime ?? 0;
        case 'sessions_played': return relax?.sessionsPlayed ?? 0;
        case 'time_played': return relax?.timeSpend ?? 0;
        default: return 0;
      }
    };

    const results = [];

    for (const task of tasks) {
      const { condition, gameId, target } = task.template;
      const currentValue = getCurrentValue(condition, gameId);

      // progress = how much user did TODAY (current - baseline), capped at target
      const rawProgress = currentValue - task.baselineValue;
      const newProgress = Math.min(Math.max(rawProgress, 0), target);

      if (newProgress !== task.progress) {
        await prisma.dailyTask.update({
          where: { id: task.id },
          data: { progress: newProgress },
        });
        results.push({
          task: task.template.title,
          condition,
          baseline: task.baselineValue,
          current: currentValue,
          todayProgress: rawProgress,
          newProgress,
          target,
          done: newProgress >= target,
        });
      }
    }

    return NextResponse.json({ success: true, updated: results.length, results });
  } catch (error) {
    if (isPrismaSchemaDriftError(error)) {
      return NextResponse.json({ success: false, updated: 0, skipped: true, results: [] });
    }

    throw error;
  }
}

export async function GET() { return sync(); }
export async function POST() { return sync(); }
