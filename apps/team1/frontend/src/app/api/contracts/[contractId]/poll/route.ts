import { getCurrentAppUser } from '@/lib/current-user';
import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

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

// Poll авах
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string }> },
) {
  try {
    const { contractId } = await params;
    const poll = await prisma.poll.findFirst({
      where: { contractId },
      include: {
        votes: {
          include: { user: { select: { id: true, username: true } } },
        },
      },
    });

    // Fetch all participants
    const participants = await prisma.contractParticipant.findMany({
      where: { contractId },
      include: { user: { select: { id: true, username: true } } },
    });

    return NextResponse.json({ poll, participants });
  } catch (e) {
    return NextResponse.json({ error: 'Алдаа гарлаа' }, { status: 500 });
  }
}

// Poll үүсгэх
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string }> },
) {
  try {
    const user = await getAuthenticatedUser();
    const { contractId } = await params;

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Зөвхөн эзэн үүсгэж болно
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
    });

    if (!contract || contract.createdById !== user.id) {
      return NextResponse.json({ error: 'Зөвшөөрөлгүй' }, { status: 403 });
    }

    // Poll үүсгэх
    const poll = await prisma.poll.create({
      data: {
        contractId,
        createdById: user.id,
      },
    });

    // Contract status → POLL
    await prisma.contract.update({
      where: { id: contractId },
      data: { status: 'POLL' },
    });

    return NextResponse.json({ poll });
  } catch (e) {
    return NextResponse.json({ error: 'Алдаа гарлаа' }, { status: 500 });
  }
}
