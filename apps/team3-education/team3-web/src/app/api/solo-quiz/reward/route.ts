import { auth } from '@clerk/nextjs/server';
import { createHmac } from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const SOLO_REWARD_ENDPOINT = 'http://localhost:3000/api/solo-play-reward';
const SOLO_MISSION_TARGET = 3;
const SOLO_REWARD_XP = 25;
const SOLO_MISSION_COOKIE = 'solo-mission-progress';

type SoloMissionState = {
  completed: number;
  claimed: boolean;
  dayKey: string;
};

const defaultMissionState = (dayKey = ''): SoloMissionState => ({
  completed: 0,
  claimed: false,
  dayKey,
});

const getSecret = () => process.env.CLERK_SECRET_KEY;

const signUserId = (userId: string) => {
  const secret = getSecret();
  if (!secret) throw new Error('Missing secret');

  return createHmac('sha256', secret).update(userId).digest('hex');
};

const normalizeDayKey = (value: string | null) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date().toISOString().slice(0, 10);
  }

  return value;
};

const getTodayKey = (req: Request) =>
  normalizeDayKey(req.headers.get('x-solo-day'));

const readMissionState = async (dayKey: string): Promise<SoloMissionState> => {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SOLO_MISSION_COOKIE)?.value;

  if (!raw) return defaultMissionState(dayKey);

  try {
    const parsed = JSON.parse(raw) as Partial<SoloMissionState>;
    const storedDayKey = normalizeDayKey(
      typeof parsed.dayKey === 'string' ? parsed.dayKey : null,
    );

    if (storedDayKey !== dayKey) {
      return defaultMissionState(dayKey);
    }

    return {
      completed: Math.min(
        SOLO_MISSION_TARGET,
        Math.max(0, Number(parsed.completed ?? 0)),
      ),
      claimed: Boolean(parsed.claimed),
      dayKey,
    };
  } catch {
    return defaultMissionState(dayKey);
  }
};

const writeMissionState = async (state: SoloMissionState) => {
  const cookieStore = await cookies();
  cookieStore.set(SOLO_MISSION_COOKIE, JSON.stringify(state), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
};

export async function GET(req: Request) {
  const mission = await readMissionState(getTodayKey(req));
  return NextResponse.json({ mission, rewardXp: 0 });
}

export async function POST(req: Request) {
  const { userId, getToken } = await auth();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const dayKey = getTodayKey(req);
  const currentMission = await readMissionState(dayKey);

  if (currentMission.claimed) {
    return NextResponse.json({ mission: currentMission, rewardXp: 0 });
  }

  const nextMission = {
    completed: Math.min(SOLO_MISSION_TARGET, currentMission.completed + 1),
    claimed: false,
    dayKey,
  };

  if (nextMission.completed < SOLO_MISSION_TARGET) {
    await writeMissionState(nextMission);
    return NextResponse.json({ mission: nextMission, rewardXp: 0 });
  }

  const token = await getToken();
  const signature = signUserId(userId);
  const res = await fetch(SOLO_REWARD_ENDPOINT, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'x-solo-reward-signature': signature,
    },
    cache: 'no-store',
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    return NextResponse.json(
      { error: data?.error ?? 'Failed to grant solo reward' },
      { status: res.status },
    );
  }

  const claimedMission = {
    completed: SOLO_MISSION_TARGET,
    claimed: true,
    dayKey,
  };

  await writeMissionState(claimedMission);

  return NextResponse.json({
    mission: claimedMission,
    rewardXp: SOLO_REWARD_XP,
    data: data ?? { ok: true },
  });
}
