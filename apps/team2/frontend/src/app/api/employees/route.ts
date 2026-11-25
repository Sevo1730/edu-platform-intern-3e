import { NextResponse } from 'next/server';
import { isPrismaSchemaDriftError, prisma } from '@/lib/prisma';
import { ensureBossOwnedCommunity, getCurrentDbUser } from '@/lib/auth';
import {
  minutesToHours,
  normalizeStoredTimeSpendMinutes,
} from '@/lib/time';

const AVATAR_IMAGES: Record<string, string> = {
  'Monkey':     '/monkey/monkeyAvatar.gif',
  'Caveman':    '/caveman/cavemanAvatar.gif',
  'Knight':     '/knight/knightAvatar.gif',
  'Office Man': '/worker/officemanAvatar.gif',
  'Cyberman':   '/cyberman/cybermanAvatar.gif',
};

function getWorkloadFromPixelaxingHours(hours: number) {
  const score = Math.min(100, Math.round((Math.max(hours, 0) / 24) * 100));

  if (score >= 80) {
    return {
      score,
      label: 'Overloaded',
      description: 'Extended Pixelaxing time suggests this employee may need workload relief.',
    };
  }

  if (score >= 55) {
    return {
      score,
      label: 'Heavy',
      description: 'Pixelaxing usage is high and points to a heavier work rhythm.',
    };
  }

  if (score >= 25) {
    return {
      score,
      label: 'Moderate',
      description: 'Pixelaxing time suggests a steady workload with some recovery time needed.',
    };
  }

  return {
    score,
    label: 'Light',
    description: 'Pixelaxing time is still low, so workload looks manageable.',
  };
}

export async function GET() {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (user.role !== 'BOSS') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const community = await ensureBossOwnedCommunity(user);
  if (!community) return NextResponse.json([]);

  try {
    const communityMembers = await prisma.user.findMany({
      where: {
        OR: [{ id: community.bossId }, { communityId: community.id }],
      },
      select: {
        id: true,
        username: true,
        department: true,
        game1Stats: true,
        game2Stats: true,
        game3Stats: true,
        relaxingStats: true,
      },
    });

    const employees = communityMembers.filter((member) => member.id !== community.bossId);
    const employeeIds = employees.map((e) => e.id);
    const communityMemberMap = new Map(
      communityMembers.map((member) => [
        member.id,
        {
          username: member.username,
          position: member.department,
        },
      ]),
    );

    const activeAvatars = await prisma.userAvatar.findMany({
      where: { userId: { in: employeeIds }, isActive: true },
      include: { avatar: true },
    });

    const activeAvatarMap = new Map(
      activeAvatars.map((ua) => [ua.userId, ua.avatar]),
    );

    const memberStats = await prisma.memberStats.findMany({
      where: {
        userId: { in: Array.from(communityMemberMap.keys()) },
        friendId: { in: Array.from(communityMemberMap.keys()) },
      },
      include: {
        gamesPlayedTogether: true,
      },
    });

    const activities = employees.map((emp) => {
      const g1 = minutesToHours(
        normalizeStoredTimeSpendMinutes({
          timeSpend: emp.game1Stats?.timeSpend ?? 0,
          sessionsCount: emp.game1Stats?.racesCompleted ?? 0,
          maxMinutesPerSession: 10,
        }),
      );
      const g2 = minutesToHours(
        normalizeStoredTimeSpendMinutes({
          timeSpend: emp.game2Stats?.timeSpend ?? 0,
          sessionsCount: emp.game2Stats?.gamesCompleted ?? 0,
          maxMinutesPerSession: 30,
        }),
      );
      const g3 = minutesToHours(
        normalizeStoredTimeSpendMinutes({
          timeSpend: emp.game3Stats?.timeSpend ?? 0,
          sessionsCount: emp.game3Stats?.racesCompleted ?? 0,
          maxMinutesPerSession: 15,
        }),
      );
      const relax = minutesToHours(
        normalizeStoredTimeSpendMinutes({
          timeSpend: emp.relaxingStats?.timeSpend ?? 0,
          sessionsCount: emp.relaxingStats?.sessionsPlayed ?? 0,
          maxMinutesPerSession: 90,
        }),
      );
      const totalTime = Math.round((g1 + g2 + g3 + relax) * 10) / 10;
      const activeAvatar = activeAvatarMap.get(emp.id);
      const workload = getWorkloadFromPixelaxingHours(relax);

      const teammateCounts = new Map<string, number>();

      memberStats.forEach((stat) => {
        if (stat.userId !== emp.id && stat.friendId !== emp.id) return;

        const counterpartId = stat.userId === emp.id ? stat.friendId : stat.userId;
        if (!communityMemberMap.has(counterpartId)) return;

        const playedCount = stat.gamesPlayedTogether.reduce(
          (sum, game) => sum + game.count,
          0,
        );

        teammateCounts.set(
          counterpartId,
          (teammateCounts.get(counterpartId) ?? 0) + playedCount,
        );
      });

      const topTeammateEntry = [...teammateCounts.entries()].sort(
        (a, b) => b[1] - a[1],
      )[0];
      const topTeammate = topTeammateEntry
        ? communityMemberMap.get(topTeammateEntry[0])
        : null;

      return {
        id: emp.id,
        username: emp.username,
        position: emp.department,
        avatar: activeAvatar?.emoji ?? '🐒',
        avatarImage: activeAvatar ? AVATAR_IMAGES[activeAvatar.name] : undefined,
        totalTime,
        games: {
          typeracer: g1,
          shooting: g2,
          racing: g3,
          relaxing: relax,
        },
        typeracerWpm: emp.game1Stats?.bestWpm ?? 0,
        pixelaxingHours: relax,
        workload,
        mostPlayedWith: topTeammate
          ? {
              username: topTeammate.username,
              position: topTeammate.position,
              count: topTeammateEntry?.[1] ?? 0,
            }
          : null,
        lastActive: 'recently',
      };
    });

    return NextResponse.json(activities);
  } catch (error) {
    if (isPrismaSchemaDriftError(error)) {
      return NextResponse.json([]);
    }

    throw error;
  }
}
