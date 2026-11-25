import { NextResponse } from 'next/server';
import { isPrismaSchemaDriftError, prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';
import { Difficulty } from '@prisma/client';

function pickRandom<T>(arr: T[]): T | null {
  if (arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function POST() {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  try {
    // Check if tasks already assigned today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todaysTasks = await prisma.dailyTask.findMany({
      where: { userId: user.id, assignedAt: { gte: todayStart } },
    });

    if (todaysTasks.length > 0) {
      return NextResponse.json({ message: 'Tasks already assigned for today', count: todaysTasks.length });
    }

    // Snapshot current game stats as baseline
    const [g1, g2, g3, relax] = await Promise.all([
      prisma.game1Stats.findUnique({ where: { userId: user.id } }),
      prisma.game2Stats.findUnique({ where: { userId: user.id } }),
      prisma.game3Stats.findUnique({ where: { userId: user.id } }),
      prisma.relaxingGameStats.findUnique({ where: { userId: user.id } }),
    ]);

    // condition → baseline value mapping
    const baseline: Record<string, number> = {
      races_completed_typeracer: g1?.racesCompleted ?? 0,
      races_won_typeracer: g1?.racesWon ?? 0,
      best_wpm: g1?.bestWpm ?? 0,
      enemies_killed: g2?.enemiesKilled ?? 0,
      best_score: g2?.bestScore ?? 0,
      games_completed: g2?.gamesCompleted ?? 0,
      races_completed_turbo: g3?.racesCompleted ?? 0,
      races_won_turbo: g3?.racesWon ?? 0,
      best_finish_time: g3?.bestFinishTime ?? 0,
      sessions_played: relax?.sessionsPlayed ?? 0,
      time_played: relax?.timeSpend ?? 0,
    };

    const getBaseline = (condition: string, gameId: string): number => {
      if (condition === 'races_completed') return gameId === 'turbo-racing' ? baseline.races_completed_turbo : baseline.races_completed_typeracer;
      if (condition === 'races_won') return gameId === 'turbo-racing' ? baseline.races_won_turbo : baseline.races_won_typeracer;
      return baseline[condition] ?? 0;
    };

    const now = new Date();
    const midnight = new Date();
    midnight.setHours(23, 59, 59, 999);

    const allTemplates = await prisma.taskTemplate.findMany();
    const gameIds = ['typeracer', 'space-shooter', 'turbo-racing', 'zen-puzzle'];

    const assigned = [];
    for (const gameId of gameIds) {
      const easyPool = allTemplates.filter((t) => t.difficulty === Difficulty.EASY && t.gameId === gameId);
      const easy = pickRandom(easyPool);

      const hardPool = allTemplates.filter(
        (t) => (t.difficulty === Difficulty.MEDIUM || t.difficulty === Difficulty.HARD) && t.gameId === gameId,
      );
      const hard = pickRandom(hardPool);

      for (const t of [easy, hard]) {
        if (t) {
          const baselineValue = getBaseline(t.condition, t.gameId);
          const task = await prisma.dailyTask.create({
            data: { userId: user.id, templateId: t.id, assignedAt: now, expiresAt: midnight, baselineValue },
          });
          assigned.push(task);
        }
      }
    }

    return NextResponse.json({ success: true, assigned: assigned.length });
  } catch (error) {
    if (isPrismaSchemaDriftError(error)) {
      return NextResponse.json({ success: false, assigned: 0, skipped: true });
    }

    throw error;
  }
}
