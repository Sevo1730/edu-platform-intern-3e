import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';

// POST /api/typeracer/solo-finish — solo тоглоом дуусахад game1Stats шинэчлэх
export async function POST(req: NextRequest) {
  try {
    const { wpm, timeSpend } = await req.json();
    const user = await getCurrentDbUser();
    if (!user) return NextResponse.json({ ok: false, reason: 'not logged in' });

    const existing = await prisma.game1Stats.findUnique({ where: { userId: user.id } });
    await prisma.game1Stats.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        timeSpend: Math.max(timeSpend ?? 0, 0),
        racesCompleted: 1,
        racesWon: 0,
        bestWpm: wpm ?? 0,
      },
      update: {
        timeSpend: { increment: Math.max(timeSpend ?? 0, 0) },
        racesCompleted: { increment: 1 },
        bestWpm: (wpm ?? 0) > (existing?.bestWpm ?? 0) ? wpm : undefined,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error('[solo-finish]', e);
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 });
  }
}
