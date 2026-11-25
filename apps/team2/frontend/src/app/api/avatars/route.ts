import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';

const AVATAR_IMAGES: Record<string, string> = {
  'Monkey':     '/monkey/monkeyAvatar.gif',
  'Caveman':    '/caveman/cavemanAvatar.gif',
  'Knight':     '/knight/knightAvatar.gif',
  'Office Man': '/worker/officemanAvatar.gif',
  'Cyberman':   '/cyberman/cybermanAvatar.gif',
};

export async function GET() {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const [allAvatars, userAvatars] = await Promise.all([
    prisma.avatar.findMany(),
    prisma.userAvatar.findMany({ where: { userId: user.id } }),
  ]);

  const ownedIds = new Set(userAvatars.map((ua) => ua.avatarId));

  const avatars = allAvatars.map((avatar) => ({
    id: avatar.id,
    name: avatar.name,
    description: avatar.description,
    price: avatar.price,
    image: AVATAR_IMAGES[avatar.name] ?? '',
    emoji: avatar.emoji,
    rarity: avatar.rarity.toLowerCase() as 'common' | 'rare' | 'epic' | 'legendary',
    owned: ownedIds.has(avatar.id),
  }));

  return NextResponse.json(avatars);
}
