import { getDB, users } from '@/db';
import { createHmac, timingSafeEqual } from 'crypto';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

const SOLO_REWARD_XP = 25;

const getUserIdFromAuthHeader = (req: NextRequest) => {
  try {
    const authHeader = req.headers.get('authorization') ?? '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) return null;

    const payload = JSON.parse(
      Buffer.from(token.split('.')[1], 'base64').toString(),
    );

    return payload.sub ?? null;
  } catch {
    return null;
  }
};

const hasValidSignature = (userId: string, req: NextRequest) => {
  const secret = process.env.CLERK_SECRET_KEY;
  const signature = req.headers.get('x-solo-reward-signature') ?? '';

  if (!secret || !signature) return false;

  const expected = createHmac('sha256', secret).update(userId).digest('hex');

  try {
    return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
};

export async function POST(req: NextRequest) {
  const userId = getUserIdFromAuthHeader(req);

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!hasValidSignature(userId, req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const DB = getDB();
  const [existingUser] = await DB.select()
    .from(users)
    .where(eq(users.id, userId));

  if (!existingUser) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const nextXp = (existingUser.xp ?? 0) + SOLO_REWARD_XP;

  await DB.update(users).set({ xp: nextXp }).where(eq(users.id, userId));

  return NextResponse.json({
    ok: true,
    userId,
    rewardXp: SOLO_REWARD_XP,
    xp: nextXp,
  });
}
