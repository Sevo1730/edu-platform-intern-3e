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

  const owned = await prisma.userAvatar.findUnique({
    where: { userId_avatarId: { userId: user.id, avatarId } },
  });
  if (!owned) return NextResponse.json({ error: 'Avatar not owned' }, { status: 400 });

  await prisma.$transaction([
    prisma.userAvatar.updateMany({ where: { userId: user.id }, data: { isActive: false } }),
    prisma.userAvatar.update({
      where: { userId_avatarId: { userId: user.id, avatarId } },
      data: { isActive: true },
    }),
  ]);

  return NextResponse.json({ success: true });
}
