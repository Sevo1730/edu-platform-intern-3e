import { getCurrentAppUser } from '@/lib/current-user';
import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

async function getAuthenticatedUser() {
  try {
    return await getCurrentAppUser();
  } catch {
    return null;
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { contractId: string } },
) {
  try {
    const user = await getAuthenticatedUser();
    const { contractId } = params;
    const { decision } = await req.json();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (decision !== 'APPROVE' && decision !== 'REJECT') {
      return NextResponse.json({ error: 'Invalid vote' }, { status: 400 });
    }

    const participant = await prisma.contractParticipant.findUnique({
      where: {
        contractId_userId: {
          contractId,
          userId: user.id,
        },
      },
    });

    if (!participant) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const poll = await prisma.poll.findFirst({
      where: {
        contractId,
        status: 'ACTIVE',
      },
      include: {
        votes: true,
      },
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    const existingVote = poll.votes.find((v) => v.userId === user.id);

    if (existingVote) {
      return NextResponse.json({ error: 'Already voted' }, { status: 400 });
    }

    // SAVE VOTE
    await prisma.vote.create({
      data: {
        pollId: poll.id,
        userId: user.id,
        decision,
      },
    });

    // 🔴 REJECT = immediate stop
    if (decision === 'REJECT') {
      await prisma.poll.update({
        where: { id: poll.id },
        data: { status: 'COMPLETED' },
      });

      await prisma.contract.update({
        where: { id: contractId },
        data: { status: 'DISCUSSION' },
      });

      return NextResponse.json({
        success: true,
        contractStatus: 'DISCUSSION',
      });
    }

    // refresh data
    const participants = await prisma.contractParticipant.findMany({
      where: { contractId },
    });

    const updatedPoll = await prisma.poll.findUnique({
      where: { id: poll.id },
      include: { votes: true },
    });

    const allVoted = participants.every((p) =>
      updatedPoll!.votes.some((v) => v.userId === p.userId),
    );

    // 🟢 ALL VOTED CHECK
    if (allVoted) {
      const allApproved = updatedPoll!.votes.every(
        (v) => v.decision === 'APPROVE',
      );

      await prisma.poll.update({
        where: { id: poll.id },
        data: { status: 'COMPLETED' },
      });

      await prisma.contract.update({
        where: { id: contractId },
        data: {
          status: allApproved ? 'LOCKED' : 'DISCUSSION',
        },
      });

      return NextResponse.json({
        success: true,
        contractStatus: allApproved ? 'LOCKED' : 'DISCUSSION',
      });
    }

    return NextResponse.json({
      success: true,
      contractStatus: 'POLL',
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
