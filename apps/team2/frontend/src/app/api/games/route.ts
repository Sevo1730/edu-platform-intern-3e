import { NextResponse } from 'next/server';
import { isPrismaSchemaDriftError, prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';
import {
  minutesToHours,
  normalizeStoredTimeSpendMinutes,
} from '@/lib/time';

const GAME_DEFINITIONS = [
  {
    id: 'typeracer',
    name: 'TypeRacer',
    description: 'Race against time and improve your typing speed',
    image: '/background/typeracer.png',
    category: 'typing' as const,
    achievements: { earned: 8, total: 12 },
    lastPlayed: '2026-03-30',
  },
  {
    id: 'space-shooter',
    name: 'Space Shooter',
    description: 'Defend the galaxy from alien invaders',
    image: '/background/spaceShooter.png',
    category: 'action' as const,
    achievements: { earned: 15, total: 20 },
    lastPlayed: '2026-03-29',
  },
  {
    id: 'turbo-racing',
    name: 'Running Man',
    description: 'High-speed racing across stunning tracks',
    image: '/background/run.png',
    category: 'racing' as const,
    achievements: { earned: 10, total: 15 },
    lastPlayed: '2026-03-28',
  },
  {
    id: 'zen-puzzle',
    name: 'Pixelaxing',
    description: 'Relax with sound mixer and visualizer',
    image: '/background/relax.png',
    category: 'relaxing' as const,
    achievements: { earned: 17, total: 28 },
    lastPlayed: '2026-03-27',
  },
];

export async function GET() {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const [g1, g2, g3, relax] = await Promise.all([
      prisma.game1Stats.findUnique({ where: { userId: user.id } }),
      prisma.game2Stats.findUnique({ where: { userId: user.id } }),
      prisma.game3Stats.findUnique({ where: { userId: user.id } }),
      prisma.relaxingGameStats.findUnique({ where: { userId: user.id } }),
    ]);

    const statsMap: Record<string, { timeSpend: number; progress: number }> = {
      typeracer: {
        timeSpend: normalizeStoredTimeSpendMinutes({
          timeSpend: g1?.timeSpend ?? 0,
          sessionsCount: g1?.racesCompleted ?? 0,
          maxMinutesPerSession: 10,
        }),
        progress: g1?.progress ?? 0,
      },
      'space-shooter': {
        timeSpend: normalizeStoredTimeSpendMinutes({
          timeSpend: g2?.timeSpend ?? 0,
          sessionsCount: g2?.gamesCompleted ?? 0,
          maxMinutesPerSession: 30,
        }),
        progress: g2?.progress ?? 0,
      },
      'turbo-racing': {
        timeSpend: normalizeStoredTimeSpendMinutes({
          timeSpend: g3?.timeSpend ?? 0,
          sessionsCount: g3?.racesCompleted ?? 0,
          maxMinutesPerSession: 15,
        }),
        progress: g3?.progress ?? 0,
      },
      'zen-puzzle': {
        timeSpend: normalizeStoredTimeSpendMinutes({
          timeSpend: relax?.timeSpend ?? 0,
          sessionsCount: relax?.sessionsPlayed ?? 0,
          maxMinutesPerSession: 90,
        }),
        progress: relax?.progress ?? 0,
      },
    };

    const games = GAME_DEFINITIONS.map((def) => ({
      ...def,
      hoursPlayed: minutesToHours(statsMap[def.id]?.timeSpend ?? 0),
      progress: statsMap[def.id]?.progress ?? 0,
    }));

    return NextResponse.json(games);
  } catch (error) {
    if (isPrismaSchemaDriftError(error)) {
      return NextResponse.json(
        GAME_DEFINITIONS.map((def) => ({
          ...def,
          hoursPlayed: 0,
          progress: 0,
        })),
      );
    }

    throw error;
  }
}
