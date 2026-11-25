import { NextRequest, NextResponse } from 'next/server';
import { isMissingMessageReadTableError } from '@/lib/db-errors';
import { getCurrentAppUser } from '@/lib/current-user';
import { ensureMessageReadTable } from '@/lib/message-read';
import prisma from '@/lib/prisma';

async function getAuthenticatedUser() {
  try {
    return await getCurrentAppUser();
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return null;
    }

    throw error;
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string }> },
) {
  const { contractId } = await params;
  const user = await getAuthenticatedUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get('cursor');
  const limit = 30;

  const participant = await prisma.contractParticipant.findUnique({
    where: {
      contractId_userId: { contractId, userId: user.id },
    },
  });

  if (!participant) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await ensureMessageReadTable();

  let messages;

  try {
    messages = await prisma.message.findMany({
      where: { contractId },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
      include: {
        user: { select: { id: true, username: true, avatarUrl: true } },
        reads: { select: { userId: true } },
      },
    });
  } catch (error) {
    if (!isMissingMessageReadTableError(error)) {
      throw error;
    }

    const fallbackMessages = await prisma.message.findMany({
      where: { contractId },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
      include: {
        user: { select: { id: true, username: true, avatarUrl: true } },
      },
    });

    messages = fallbackMessages.map((message) => ({
      ...message,
      reads: [],
    }));
  }

  const hasMore = messages.length > limit;
  if (hasMore) messages.pop();

  return NextResponse.json({
    messages: messages.reverse(),
    nextCursor: hasMore ? messages[0]?.id : null,
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string }> },
) {
  const { contractId } = await params;
  const user = await getAuthenticatedUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const { content, type = 'TEXT', fileUrl } = body;

  if (!content?.trim()) {
    return NextResponse.json({ error: 'Content required' }, { status: 400 });
  }

  const participant = await prisma.contractParticipant.findUnique({
    where: {
      contractId_userId: { contractId, userId: user.id },
    },
  });

  if (!participant) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await ensureMessageReadTable();

  const message = await prisma.message.create({
    data: {
      contractId,
      userId: user.id,
      content,
      type,
      fileUrl: fileUrl ?? null,
    },
    include: {
      user: { select: { id: true, username: true, avatarUrl: true } },
    },
  });

  return NextResponse.json(message, { status: 201 });
}
