import { Role } from '@prisma/client';
import { isPrismaSchemaDriftError, prisma } from './prisma';

type PlayerWithUser = {
  userId: string;
};

function hasUserId(
  player: { userId: string | null },
): player is PlayerWithUser {
  return Boolean(player.userId);
}

function getCommunityKey(user: {
  id: string;
  role: Role;
  communityId: string | null;
  ownedCommunity: { id: string } | null;
}) {
  if (user.role === Role.BOSS) {
    return user.ownedCommunity?.id ?? null;
  }

  return user.communityId;
}

export async function recordSessionMemberStats(params: {
  sessionId: string;
  gameId: string;
  winnerUserId?: string | null;
}) {
  const { sessionId, gameId, winnerUserId = null } = params;

  try {
    const session = await prisma.gameSession.findUnique({
      where: { id: sessionId },
      select: {
        players: {
          select: {
            userId: true,
          },
        },
      },
    });

    if (!session) return;

    const uniqueUserIds = [...new Set(session.players.filter(hasUserId).map((player) => player.userId))];
    if (uniqueUserIds.length < 2) return;

    const users = await prisma.user.findMany({
      where: {
        id: { in: uniqueUserIds },
      },
      select: {
        id: true,
        role: true,
        communityId: true,
        ownedCommunity: {
          select: {
            id: true,
          },
        },
      },
    });

    const communityKeyByUserId = new Map(
      users.map((user) => [user.id, getCommunityKey(user)]),
    );

    await prisma.$transaction(async (tx) => {
      for (const userId of uniqueUserIds) {
        const userCommunityKey = communityKeyByUserId.get(userId);
        if (!userCommunityKey) continue;

        for (const friendId of uniqueUserIds) {
          if (friendId === userId) continue;

          const friendCommunityKey = communityKeyByUserId.get(friendId);
          if (!friendCommunityKey || friendCommunityKey !== userCommunityKey) {
            continue;
          }

          const wins = winnerUserId === userId ? 1 : 0;
          const losses = winnerUserId === friendId ? 1 : 0;

          const memberStat = await tx.memberStats.upsert({
            where: {
              userId_friendId: {
                userId,
                friendId,
              },
            },
            update: {
              wins: wins ? { increment: wins } : undefined,
              losses: losses ? { increment: losses } : undefined,
            },
            create: {
              userId,
              friendId,
              wins,
              losses,
            },
          });

          const existingGameCount = await tx.gamesPlayedTogether.findFirst({
            where: {
              memberStatsId: memberStat.id,
              gameId,
            },
            select: {
              id: true,
            },
          });

          if (existingGameCount) {
            await tx.gamesPlayedTogether.update({
              where: {
                id: existingGameCount.id,
              },
              data: {
                count: {
                  increment: 1,
                },
              },
            });
          } else {
            await tx.gamesPlayedTogether.create({
              data: {
                memberStatsId: memberStat.id,
                gameId,
                count: 1,
              },
            });
          }
        }
      }
    });
  } catch (error) {
    if (isPrismaSchemaDriftError(error)) {
      return;
    }

    throw error;
  }
}
