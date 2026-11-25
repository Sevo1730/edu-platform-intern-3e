import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  getCurrentDbUser,
  getResolvedUserCommunity,
  getUserOnboardingState,
} from '@/lib/auth';

const STATIC_ACHIEVEMENTS = [
  { id: '1', name: 'First Steps',   description: 'Complete your first game', icon: '🎮', earned: true,  earnedDate: '2026-03-15' },
  { id: '2', name: 'Level Master',  description: 'Reach level 20',           icon: '⭐', earned: true,  earnedDate: '2026-03-28' },
  { id: '3', name: 'Collector',     description: 'Own 10 avatars',            icon: '🎁', earned: true,  earnedDate: '2026-03-20' },
  { id: '4', name: 'Legendary',     description: 'Reach level 50',            icon: '👑', earned: false },
  { id: '5', name: 'Wealthy',       description: 'Accumulate 10,000 coins',   icon: '💰', earned: false },
];

export async function GET() {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const [character, activeAvatar, resolvedCommunity, onboarding] = await Promise.all([
    prisma.character.findUnique({ where: { userId: user.id } }),
    prisma.userAvatar.findFirst({ where: { userId: user.id, isActive: true } }),
    getResolvedUserCommunity(user),
    getUserOnboardingState(user),
  ]);

  const level = character?.level ?? 1;
  const xpToNextLevel = Math.floor(10000 * Math.pow(1.15, level - 1));
  const needsOnboarding =
    user.role === Role.BOSS ? false : onboarding.needsOnboarding;

  return NextResponse.json({
    name: user.username,
    level,
    xp: user.xp,
    xpToNextLevel,
    coins: user.coins,
    currentAvatarId: activeAvatar?.avatarId ?? '',
    role: user.role,
    needsOnboarding,
    communityName: resolvedCommunity?.name ?? null,
    communityInviteCode:
      user.role === Role.BOSS ? resolvedCommunity?.inviteCode ?? null : null,
    achievements: STATIC_ACHIEVEMENTS,
    completedTasks: [],
  });
}
