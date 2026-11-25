import { Prisma, Role, type User } from '@prisma/client';
import { auth, currentUser } from '@clerk/nextjs/server';
import { isClerkConfigured } from './clerk';
import { prisma } from './prisma';

const CLERK_PASSWORD_PLACEHOLDER = '__clerk_managed_account__';

const safeUserSelect = Prisma.validator<Prisma.UserSelect>()({
  id: true,
  username: true,
  email: true,
  password: true,
  xp: true,
  coins: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  communityId: true,
});

const safeCommunitySelect = Prisma.validator<Prisma.CommunitySelect>()({
  id: true,
  name: true,
  inviteCode: true,
  bossId: true,
  createdAt: true,
});

function sanitizeUsername(value: string) {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return cleaned || 'player';
}

function pickPrimaryEmail(
  clerkUser: Awaited<ReturnType<typeof currentUser>>,
) {
  if (!clerkUser) return null;

  return (
    clerkUser.emailAddresses.find(
      (email) => email.id === clerkUser.primaryEmailAddressId,
    )?.emailAddress ?? clerkUser.emailAddresses[0]?.emailAddress ?? null
  );
}

function pickDisplayName(
  clerkUser: Awaited<ReturnType<typeof currentUser>>,
  email: string,
) {
  if (!clerkUser) return email.split('@')[0];

  const fullName = [clerkUser.firstName, clerkUser.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();

  return (
    fullName ||
    clerkUser.username ||
    email.split('@')[0] ||
    'Player'
  );
}

async function generateUniqueUsername(base: string) {
  const normalizedBase = sanitizeUsername(base);
  let candidate = normalizedBase;
  let suffix = 1;

  while (
    await prisma.user.findUnique({
      where: { username: candidate },
      select: { id: true },
    })
  ) {
    candidate = `${normalizedBase}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

async function generateInviteCode() {
  let inviteCode = '';

  do {
    inviteCode = Math.random().toString(36).slice(2, 8).toUpperCase();
  } while (await prisma.community.findUnique({ where: { inviteCode } }));

  return inviteCode;
}

async function ensureStarterProfile(
  user: Pick<User, 'id'>,
  displayName: string,
) {
  try {
    await prisma.character.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        name: displayName.slice(0, 32) || 'Pixel Hero',
        level: 1,
      },
    });
  } catch {
    // Starter profile data is best-effort only and must never block auth.
  }

  try {
    const avatarCount = await prisma.userAvatar.count({
      where: { userId: user.id },
    });

    if (avatarCount === 0) {
      const monkeyAvatar = await prisma.avatar.findFirst({
        where: { name: 'Monkey' },
      });

      if (monkeyAvatar) {
        await prisma.userAvatar.create({
          data: {
            userId: user.id,
            avatarId: monkeyAvatar.id,
            isActive: true,
          },
        });
      }
    }
  } catch {
    // Starter profile data is best-effort only and must never block auth.
  }

  // Daily tasks are now assigned from TaskTemplate records by dedicated task routes.
  // Keep auth resilient and avoid creating stale task rows during sign-in.
}

export async function getUserOnboardingState(
  user: Pick<User, 'id' | 'username' | 'role' | 'communityId'>,
) {
  const community = await getResolvedUserCommunity(user);

  return {
    completed: Boolean(community),
    needsOnboarding: !community,
    community,
  };
}

export async function ensureBossOwnedCommunity(
  user: Pick<User, 'id' | 'username' | 'role'>,
) {
  if (user.role !== Role.BOSS) return null;

  const existingUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      ownedCommunity: {
        select: safeCommunitySelect,
      },
    },
  });

  if (existingUser?.ownedCommunity) {
    return existingUser.ownedCommunity;
  }

  return prisma.community.create({
    data: {
      name: `${user.username}'s team`,
      inviteCode: await generateInviteCode(),
      bossId: user.id,
    },
    select: safeCommunitySelect,
  });
}

export async function getResolvedUserCommunity(
  user: Pick<User, 'id' | 'username' | 'role' | 'communityId'>,
) {
  if (user.role === Role.BOSS) {
    return ensureBossOwnedCommunity(user);
  }

  if (!user.communityId) return null;

  const existingUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      community: {
        select: safeCommunitySelect,
      },
    },
  });

  return existingUser?.community ?? null;
}

export async function getCurrentDbUser() {
  if (!isClerkConfigured()) return null;

  const { userId } = await auth();
  if (!userId) return null;

  const clerkUser = await currentUser();
  const email = pickPrimaryEmail(clerkUser);

  if (!email) return null;

  const displayName = pickDisplayName(clerkUser, email);
  // Use email as the durable lookup key so auth keeps working even if some
  // environments haven't applied the optional clerkId migration yet.
  let user = await prisma.user.findUnique({
    where: { email },
    select: safeUserSelect,
  });

  if (!user) {
    const username = await generateUniqueUsername(
      clerkUser?.username || displayName || email.split('@')[0],
    );

    user = await prisma.user.create({
      data: {
        username,
        email,
        password: CLERK_PASSWORD_PLACEHOLDER,
        role: Role.EMPLOYEE,
      },
      select: safeUserSelect,
    });
  } else if (user.email !== email) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        email,
      },
      select: safeUserSelect,
    });
  }

  await ensureStarterProfile(user, displayName);

  return user;
}
