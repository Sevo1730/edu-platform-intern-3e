import { ensureContractFlowSchema } from '@/lib/contract-schema';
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

// Verify статус авах
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string }> },
) {
  try {
    await ensureContractFlowSchema();

    const { contractId } = await params;
    const verifications = await prisma.verification.findMany({
      where: { contractId },
      include: {
        user: { select: { id: true, username: true } },
      },
    });

    return NextResponse.json({ verifications });
  } catch (e) {
    return NextResponse.json({ error: 'Алдаа гарлаа' }, { status: 500 });
  }
}

// Verification хадгалах
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string }> },
) {
  try {
    await ensureContractFlowSchema();

    const user = await getAuthenticatedUser();
    const { contractId } = await params;
    const { idFrontUrl, idBackUrl, selfieUrl, status } = await req.json();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!['PENDING', 'MATCHED', 'FAILED', 'REVIEW'].includes(status)) {
      return NextResponse.json({ error: 'Төлөв буруу байна' }, { status: 400 });
    }

    const participant = await prisma.contractParticipant.findUnique({
      where: { contractId_userId: { contractId, userId: user.id } },
    });

    if (!participant) {
      return NextResponse.json({ error: 'Зөвшөөрөлгүй' }, { status: 403 });
    }

    // Давхар verify хийсэн эсэх
    const existing = await prisma.verification.findUnique({
      where: { contractId_userId: { contractId, userId: user.id } },
    });

    if (existing) {
      // Байгаа бол update
      const updated = await prisma.verification.update({
        where: { contractId_userId: { contractId, userId: user.id } },
        data: { idFrontUrl, idBackUrl, selfieUrl, status },
      });
      return NextResponse.json({ verification: updated });
    }

    // Шинэ verification үүсгэх
    const verification = await prisma.verification.create({
      data: {
        contractId,
        userId: user.id,
        idFrontUrl,
        idBackUrl,
        selfieUrl,
        status,
      },
    });

    // Бүх оролцогчид verify хийсэн эсэх шалгах
    const participants = await prisma.contractParticipant.findMany({
      where: { contractId },
    });

    const verifications = await prisma.verification.findMany({
      where: { contractId },
    });

    const allVerified = participants.every((p) =>
      verifications.some(
        (v) => v.userId === p.userId && v.status === 'MATCHED',
      ),
    );

    if (allVerified) {
      await prisma.contract.update({
        where: { id: contractId },
        data: { status: 'LOCKED' },
      });

      return NextResponse.json({
        verification,
        contractStatus: 'LOCKED',
      });
    }

    return NextResponse.json({ verification, contractStatus: 'VERIFY' });
  } catch (e) {
    return NextResponse.json({ error: 'Алдаа гарлаа' }, { status: 500 });
  }
}
