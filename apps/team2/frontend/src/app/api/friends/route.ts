import { NextResponse } from 'next/server';
import { Prisma, Role } from '@prisma/client';
import { isPrismaSchemaDriftError, prisma } from '@/lib/prisma';
import { getCurrentDbUser, getResolvedUserCommunity } from '@/lib/auth';

const AVATAR_IMAGES: Record<string, string> = {
  'Monkey':     '/monkey/monkeyAvatar.gif',
  'Caveman':    '/caveman/cavemanAvatar.gif',
  'Knight':     '/knight/knightAvatar.gif',
  'Office Man': '/worker/officemanAvatar.gif',
  'Cyberman':   '/cyberman/cybermanAvatar.gif',
};

type MemberStatWithGames = Prisma.MemberStatsGetPayload<{
  include: {
    gamesPlayedTogether: true;
  };
}>;

function normalizePairStats(
  directStat?: MemberStatWithGames,
  reverseStat?: MemberStatWithGames,
) {
  const directPerspective = {
    wins: directStat?.wins ?? 0,
    losses: directStat?.losses ?? 0,
  };
  const reversePerspective = {
    wins: reverseStat?.losses ?? 0,
    losses: reverseStat?.wins ?? 0,
  };

  const samePerspective =
    directPerspective.wins === reversePerspective.wins &&
    directPerspective.losses === reversePerspective.losses;

  const directTotal =
    directPerspective.wins + directPerspective.losses;
  const reverseTotal =
    reversePerspective.wins + reversePerspective.losses;

  const normalizedPerspective = !directStat && reverseStat
    ? reversePerspective
    : directStat && reverseStat && !samePerspective
      ? reverseTotal >= directTotal
        ? reversePerspective
        : directPerspective
      : directPerspective;

  const gamesPlayedTogether = Object.values(
    [...(directStat?.gamesPlayedTogether ?? []), ...(reverseStat?.gamesPlayedTogether ?? [])].reduce<
      Record<string, { gameId: string; count: number }>
    >((acc, game) => {
      acc[game.gameId] = {
        gameId: game.gameId,
        count: Math.max(acc[game.gameId]?.count ?? 0, game.count),
      };

      return acc;
    }, {}),
  );

  return {
    wins: normalizedPerspective.wins,
    losses: normalizedPerspective.losses,
    gamesPlayedTogether,
  };
}

export async function GET() {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const community = await getResolvedUserCommunity(user);
  if (!community) {
    return NextResponse.json([]);
  }

  type CommunityMember = {
    id: string;
    username: string;
    department: string | null;
    role: Role;
  };

  let communityMembers: CommunityMember[] = [];

  try {
    communityMembers = await prisma.user.findMany({
      where: {
        OR: [{ id: community.bossId }, { communityId: community.id }],
        NOT: { id: user.id },
      },
      select: {
        id: true,
        username: true,
        department: true,
        role: true,
      },
      orderBy: [{ role: 'asc' }, { username: 'asc' }],
    });
  } catch {
    const usersWithoutDepartment = await prisma.user.findMany({
      where: {
        OR: [{ id: community.bossId }, { communityId: community.id }],
        NOT: { id: user.id },
      },
      select: {
        id: true,
        username: true,
        role: true,
      },
      orderBy: [{ role: 'asc' }, { username: 'asc' }],
    });

    communityMembers = usersWithoutDepartment.map((member) => ({
      ...member,
      department: null,
    }));
  }

  const memberIds = communityMembers.map((member) => member.id);
  let memberStats: MemberStatWithGames[] = [];

  try {
    memberStats = await prisma.memberStats.findMany({
      where: {
        OR: [
          {
            userId: user.id,
            friendId: { in: memberIds },
          },
          {
            userId: { in: memberIds },
            friendId: user.id,
          },
        ],
      },
      include: {
        gamesPlayedTogether: true,
      },
    });
  } catch (error) {
    if (!isPrismaSchemaDriftError(error)) {
      throw error;
    }
  }

  const activeAvatars = await prisma.userAvatar.findMany({
    where: { userId: { in: memberIds }, isActive: true },
    include: { avatar: true },
  });

  const activeAvatarMap = new Map(
    activeAvatars.map((ua) => [ua.userId, ua.avatar]),
  );

  const friends = communityMembers.map((member) => {
    const activeAvatar = activeAvatarMap.get(member.id);
    const directStat = memberStats.find(
      (stat) => stat.userId === user.id && stat.friendId === member.id,
    );
    const reverseStat = memberStats.find(
      (stat) => stat.userId === member.id && stat.friendId === user.id,
    );
    const normalizedStats = normalizePairStats(directStat, reverseStat);

    return {
      id: member.id,
      name: member.username,
      department: member.department,
      role: member.role,
      avatar: activeAvatar?.emoji ?? '🐒',
      avatarImage: activeAvatar ? AVATAR_IMAGES[activeAvatar.name] : undefined,
      status: 'offline' as const,
      wins: normalizedStats.wins,
      losses: normalizedStats.losses,
      gamesPlayedTogether: normalizedStats.gamesPlayedTogether,
    };
  });

  return NextResponse.json(friends);
}
