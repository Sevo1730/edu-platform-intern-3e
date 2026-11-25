import {
  contractStatusToDashboardStatus,
  contractTypeToCategory,
  formatDate,
} from '@/lib/contracts';
import { ensureContractFlowSchema } from '@/lib/contract-schema';
import { getContractRoomDetails } from '@/lib/contract-room';
import { getCurrentAppUser } from '@/lib/current-user';
import {
  importStoredFileToEditorContent,
  normalizeEditorContent,
} from '@/lib/document-import';
import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { resolvePublicFilePath } from '@/lib/contract-file-storage';

type JsonNode = {
  type?: string;
  text?: string;
  content?: JsonNode[];
};

function parseJsonLike(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();

  if (
    (!trimmed.startsWith('{') &&
      !trimmed.startsWith('[') &&
      !trimmed.startsWith('"')) ||
    !trimmed
  ) {
    return value;
  }

  try {
    const parsed = JSON.parse(trimmed);

    if (parsed === value) {
      return value;
    }

    return parseJsonLike(parsed);
  } catch {
    return value;
  }
}

function extractPlainText(node: unknown): string {
  const parsedNode = parseJsonLike(node);

  if (!parsedNode) {
    return '';
  }

  if (typeof parsedNode === 'string') {
    return parsedNode;
  }

  if (Array.isArray(parsedNode)) {
    return parsedNode.map((entry) => extractPlainText(entry)).join(' ');
  }

  if (typeof parsedNode !== 'object') {
    return '';
  }

  const jsonNode = parsedNode as JsonNode;
  const ownText = typeof jsonNode.text === 'string' ? jsonNode.text : '';
  const childText = Array.isArray(jsonNode.content)
    ? jsonNode.content.map((entry) => extractPlainText(entry)).join(' ')
    : '';

  return [ownText, childText].filter(Boolean).join(' ');
}

function normalizeText(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

function trimSnippet(value: string, maxLength = 72) {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

function quoteSnippet(value: string) {
  return `"${trimSnippet(value)}"`;
}

function summarizeEdit(before: unknown, after: unknown) {
  const beforeText = normalizeText(extractPlainText(before));
  const afterText = normalizeText(extractPlainText(after));

  if (!beforeText && afterText) {
    return {
      action: 'гэрээний агуулгыг эхлүүлсэн',
      detail: quoteSnippet(afterText),
    };
  }

  if (beforeText && !afterText) {
    return {
      action: 'бүх агуулгыг арилгасан',
      detail: quoteSnippet(beforeText),
    };
  }

  if (beforeText === afterText) {
    return {
      action: 'формат засвар хийсэн',
      detail: beforeText ? quoteSnippet(beforeText) : undefined,
    };
  }

  let prefixLength = 0;
  const sharedPrefixLimit = Math.min(beforeText.length, afterText.length);

  while (
    prefixLength < sharedPrefixLimit &&
    beforeText[prefixLength] === afterText[prefixLength]
  ) {
    prefixLength += 1;
  }

  let suffixLength = 0;
  const remainingBefore = beforeText.length - prefixLength;
  const remainingAfter = afterText.length - prefixLength;
  const sharedSuffixLimit = Math.min(remainingBefore, remainingAfter);

  while (
    suffixLength < sharedSuffixLimit &&
    beforeText[beforeText.length - 1 - suffixLength] ===
      afterText[afterText.length - 1 - suffixLength]
  ) {
    suffixLength += 1;
  }

  const removedText = beforeText
    .slice(prefixLength, beforeText.length - suffixLength)
    .trim();
  const addedText = afterText
    .slice(prefixLength, afterText.length - suffixLength)
    .trim();

  if (addedText && !removedText) {
    return {
      action: 'нэмсэн',
      detail: quoteSnippet(addedText),
    };
  }

  if (removedText && !addedText) {
    return {
      action: 'устгасан',
      detail: quoteSnippet(removedText),
    };
  }

  if (removedText && addedText) {
    return {
      action: 'сольсон',
      detail: `${quoteSnippet(removedText)} -> ${quoteSnippet(addedText)}`,
    };
  }

  return {
    action: 'формат засвар хийсэн',
    detail: afterText ? quoteSnippet(afterText) : undefined,
  };
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await ensureContractFlowSchema();

    const user = await getCurrentAppUser();
    const { id } = await params;
    const { content } = await request.json();
    const details = await getContractRoomDetails(id, user.id);

    if (!details) {
      return NextResponse.json({ error: 'Гэрээ олдсонгүй.' }, { status: 404 });
    }

    if (details.currentMembership === 'none' || !details.canEdit) {
      return NextResponse.json(
        { error: 'Та энэ гэрээг засах эрхгүй байна.' },
        { status: 403 },
      );
    }

    if (!details.canManage && !details.workspaceStarted) {
      return NextResponse.json(
        { error: 'Үүсгэгч ажлын өрөөг нээсний дараа засварлана.' },
        { status: 403 },
      );
    }

    const normalizedContent = normalizeEditorContent(content);

    const contract = await prisma.contract.findUnique({
      where: { id },
    });

    if (!contract) {
      return NextResponse.json({ error: 'Гэрээ олдсонгүй.' }, { status: 404 });
    }

    const version = await prisma.contractVersion.create({
      data: {
        contractId: id,
        content: normalizedContent,
      },
    });

    return NextResponse.json(version, { status: 201 });
  } catch (error) {
    console.error('Failed to save version', error);
    return NextResponse.json({ error: 'Хадгалж чадсангүй.' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    await ensureContractFlowSchema();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id') ?? '';
    const user = await getCurrentAppUser();
    const details = await getContractRoomDetails(id, user.id);

    if (!details) {
      return NextResponse.json({ error: 'Гэрээ олдсонгүй.' }, { status: 404 });
    }

    if (details.currentMembership === 'none') {
      return NextResponse.json(
        { error: 'Та энэ гэрээний мэдээллийг харах эрхгүй байна.' },
        { status: 403 },
      );
    }

    if (!details.canManage && !details.workspaceStarted) {
      return NextResponse.json(
        { error: 'Үүсгэгч ажлын өрөөг нээсний дараа орно.' },
        { status: 403 },
      );
    }

    const contract = await prisma.contract.findUnique({
      where: { id },
      include: {
        files: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        participants: {
          include: { user: true },
        },
        versions: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            edits: {
              include: { user: true },
              orderBy: { createdAt: 'desc' },
              take: 10,
            },
          },
        },
        _count: {
          select: { participants: true },
        },
      },
    });

    if (!contract) {
      return NextResponse.json({ error: 'Гэрээ олдсонгүй.' }, { status: 404 });
    }

    const latestVersion = contract.versions[0];
    const normalizedLatestContent = latestVersion
      ? normalizeEditorContent(latestVersion.content)
      : null;
    let content = normalizedLatestContent;

    if (
      latestVersion &&
      normalizedLatestContent &&
      JSON.stringify(latestVersion.content) !==
        JSON.stringify(normalizedLatestContent)
    ) {
      await prisma.contractVersion.update({
        where: { id: latestVersion.id },
        data: { content: normalizedLatestContent },
      });
    }

    if (!content && contract.files[0]) {
      const latestFile = contract.files[0];

      try {
        const importedContent = normalizeEditorContent(
          await importStoredFileToEditorContent(
            resolvePublicFilePath(latestFile.fileUrl),
            latestFile.name,
          ),
        );
        content = importedContent;

        await prisma.contractVersion.create({
          data: {
            contractId: contract.id,
            content: importedContent,
          },
        });
      } catch (error) {
        console.error(
          'Failed to import stored file into contract content',
          error,
        );
      }
    }

    return NextResponse.json({
      id: contract.id,
      name: contract.name,
      category: contractTypeToCategory(contract.type),
      status: contractStatusToDashboardStatus(contract.status),
      participantCount: contract._count.participants,
      participants: contract.participants.map((p) => ({
        id: p.id,
        userId: p.user.id,
        name: p.user.username ?? p.user.email ?? p.user.register,
        role: p.role,
        joinedAt: formatDate(p.joinedAt),
      })),
      joinCode: contract.joinCode,
      lastUpdated: formatDate(contract.updatedAt),
      content,
      edits: contract.versions
        .flatMap((v) => v.edits)
        .sort(
          (left, right) => right.createdAt.getTime() - left.createdAt.getTime(),
        )
        .map((e) => ({
          ...summarizeEdit(e.before, e.after),
          id: e.id,
          userId: e.user.id,
          userName: e.user.username ?? e.user.email ?? e.user.register,
          createdAt: formatDate(e.createdAt),
        })),
    });
  } catch (error) {
    console.error('Failed to fetch contract', error);
    return NextResponse.json(
      { error: 'Гэрээ ачаалж чадсангүй.' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await ensureContractFlowSchema();

    const { id } = await params;

    const contract = await prisma.contract.findUnique({
      where: { id },
    });

    if (!contract) {
      return NextResponse.json({ error: 'Гэрээ олдсонгүй.' }, { status: 404 });
    }

    await prisma.contract.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Гэрээ амжилттай устгагдлаа.' });
  } catch (error) {
    console.error('Failed to delete contract', error);
    return NextResponse.json(
      { error: 'Гэрээ устгаж чадсангүй.' },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await ensureContractFlowSchema();

    const { id } = await params;
    const { name, status } = await request.json();

    const contract = await prisma.contract.findUnique({
      where: { id },
    });

    if (!contract) {
      return NextResponse.json({ error: 'Гэрээ олдсонгүй.' }, { status: 404 });
    }

    const updated = await prisma.contract.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(status && { status }),
      },
    });

    return NextResponse.json({
      id: updated.id,
      name: updated.name,
      status: contractStatusToDashboardStatus(updated.status),
      lastUpdated: formatDate(updated.updatedAt),
    });
  } catch (error) {
    console.error('Failed to update contract', error);
    return NextResponse.json(
      { error: 'Гэрээ шинэчилж чадсангүй.' },
      { status: 500 },
    );
  }
}
