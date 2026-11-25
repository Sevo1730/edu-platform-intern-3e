import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentDbUser } from '@/lib/auth';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: avatarId } = await params;
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const avatar = await prisma.avatar.findUnique({ where: { id: avatarId } });
  if (!avatar) return NextResponse.json({ error: 'Avatar not found' }, { status: 404 });

  const alreadyOwned = await prisma.userAvatar.findUnique({
    where: { userId_avatarId: { userId: user.id, avatarId } },
  });
  if (alreadyOwned) return NextResponse.json({ error: 'Already owned' }, { status: 400 });

  if (user.coins < avatar.price) {
    return NextResponse.json({ error: 'Not enough coins' }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.user.updateMany({ where: { id: user.id }, data: { coins: { decrement: avatar.price } } }),
    prisma.userAvatar.create({ data: { userId: user.id, avatarId, isActive: false } }),
  ]);

  return NextResponse.json({ success: true });
}
