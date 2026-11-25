import { NextRequest, NextResponse } from 'next/server';
import { getCurrentAppUser } from '@/lib/current-user';
import { isMissingMessageReadTableError } from '@/lib/db-errors';
import { ensureMessageReadTable } from '@/lib/message-read';
import { getPrismaClient } from '@/lib/prisma';

// POST — уншсан тэмдэглэх (bulk)
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string }> },
) {
  const prisma = getPrismaClient();
  const { contractId } = await params;
  let user;

  try {
    user = await getCurrentAppUser();
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    throw error;
  }

  const { messageIds }: { messageIds: string[] } = await req.json();

  if (!Array.isArray(messageIds) || messageIds.length === 0) {
    return NextResponse.json({ error: 'messageIds required' }, { status: 400 });
  }

  await ensureMessageReadTable();

  const contractMessages = await prisma.message.findMany({
    where: {
      contractId,
      id: { in: messageIds },
    },
    select: { id: true },
  });

  // createMany + skipDuplicates — давхардсан read-ийг алгасна
  try {
    if (contractMessages.length > 0) {
      await prisma.messageRead.createMany({
        data: contractMessages.map((message) => ({
          messageId: message.id,
          userId: user.id,
        })),
        skipDuplicates: true,
      });
    }
  } catch (error) {
    if (!isMissingMessageReadTableError(error)) {
      throw error;
    }
  }

  return NextResponse.json({ success: true });
}
