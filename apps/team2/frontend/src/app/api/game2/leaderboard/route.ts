import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';

export async function POST(request: Request) {
  const { playerName, score, wave } = (await request.json()) as {
    playerName: string;
    score: number;
    wave: number;
  };

  const user = await getCurrentDbUser().catch(() => null);

  try {
    // Save the leaderboard entry
    await prisma.game2Leaderboard.create({
      data: {
        playerName,
        score,
        wave,
        userId: user?.id,
      },
    });

    // Fetch top 10 scores sorted by score, then by wave
    const topScores = await prisma.game2Leaderboard.findMany({
      orderBy: [{ score: 'desc' }, { wave: 'desc' }],
      take: 10,
    });

    return NextResponse.json({
      success: true,
      leaderboard: topScores.map((entry) => ({
        name: entry.playerName,
        score: entry.score,
        wave: entry.wave,
      })),
    });
  } catch (error) {
    console.error('Failed to save leaderboard entry:', error);
    return NextResponse.json(
      { error: 'Failed to save leaderboard entry' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const topScores = await prisma.game2Leaderboard.findMany({
      orderBy: [{ score: 'desc' }, { wave: 'desc' }],
      take: 10,
    });

    return NextResponse.json({
      success: true,
      leaderboard: topScores.map((entry) => ({
        name: entry.playerName,
        score: entry.score,
        wave: entry.wave,
      })),
    });
  } catch (error) {
    console.error('Failed to fetch leaderboard:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}
