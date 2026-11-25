import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import {
  getCurrentDbUser,
  getResolvedUserCommunity,
  getUserOnboardingState,
} from '@/lib/auth';
import { prisma } from '@/lib/prisma';

function normalizeInviteCode(value: string) {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
}

async function generateInviteCode() {
  let inviteCode = '';

  do {
    inviteCode = Math.random().toString(36).slice(2, 8).toUpperCase();
  } while (await prisma.community.findUnique({ where: { inviteCode } }));

  return inviteCode;
}

async function updateUserRoleAndCommunity(
  userId: string,
  data: {
    role: Role;
    communityId: string | null;
    department?: string;
    username?: string;
  },
) {
  const normalizedDepartment = data.department?.trim() || undefined;
  const normalizedUsername = data.username?.trim() || undefined;

  try {
    await prisma.user.updateMany({
      where: { id: userId },
      data: {
        role: data.role,
        communityId: data.communityId,
        department: normalizedDepartment,
        ...(normalizedUsername ? { username: normalizedUsername } : {}),
      },
    });
  } catch {
    await prisma.user.updateMany({
      where: { id: userId },
      data: {
        role: data.role,
        communityId: data.communityId,
      },
    });
  }
}

export async function GET() {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const [onboarding, resolvedCommunity] = await Promise.all([
    getUserOnboardingState(user),
    getResolvedUserCommunity(user),
  ]);

  return NextResponse.json({
    role: user.role,
    completed: onboarding.completed,
    needsOnboarding: onboarding.needsOnboarding,
    communityName: resolvedCommunity?.name ?? null,
    communityInviteCode:
      user.role === Role.BOSS ? resolvedCommunity?.inviteCode ?? null : null,
  });
}

export async function POST(request: Request) {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = (await request.json()) as {
    role?: 'BOSS' | 'EMPLOYEE';
    communityName?: string;
    inviteCode?: string;
    department?: string;
    username?: string;
  };

  // Validate username uniqueness upfront if one was provided
  const desiredUsername = body.username?.trim() || undefined;
  if (desiredUsername) {
    const conflict = await prisma.user.findUnique({
      where: { username: desiredUsername },
      select: { id: true },
    });
    if (conflict && conflict.id !== user.id) {
      return NextResponse.json(
        { error: 'Username is already taken' },
        { status: 409 },
      );
    }
  }

  if (body.role === 'BOSS') {
    const communityName =
      body.communityName?.trim() || `${desiredUsername ?? user.username}'s team`;

    const existingCommunity = await prisma.community.findUnique({
      where: { bossId: user.id },
    });

    const community = existingCommunity
      ? await prisma.community.update({
          where: { bossId: user.id },
          data: { name: communityName },
        })
      : await prisma.community.create({
          data: {
            name: communityName,
            inviteCode: await generateInviteCode(),
            bossId: user.id,
          },
        });

    await updateUserRoleAndCommunity(user.id, {
      role: Role.BOSS,
      communityId: null,
      department: body.department,
      username: desiredUsername,
    });

    return NextResponse.json({
      success: true,
      role: 'BOSS',
      communityName: community.name,
      communityInviteCode: community.inviteCode,
    });
  }

  if (body.role === 'EMPLOYEE') {
    const inviteCode = normalizeInviteCode(body.inviteCode ?? '');

    if (!inviteCode) {
      return NextResponse.json(
        { error: 'Invite code is required' },
        { status: 400 },
      );
    }

    const community = await prisma.community.findUnique({
      where: { inviteCode },
    });

    if (!community) {
      return NextResponse.json(
        { error: 'Invite code not found' },
        { status: 404 },
      );
    }

    await updateUserRoleAndCommunity(user.id, {
      role: Role.EMPLOYEE,
      communityId: community.id,
      department: body.department,
      username: desiredUsername,
    });

    return NextResponse.json({
      success: true,
      role: 'EMPLOYEE',
      communityName: community.name,
      communityInviteCode: null,
    });
  }

  return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
}
