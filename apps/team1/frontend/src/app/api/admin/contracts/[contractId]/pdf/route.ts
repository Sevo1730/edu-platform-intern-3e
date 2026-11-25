import { readFile } from 'fs/promises';
import path from 'path';

import { FileType } from '@/generated/prisma/enums';
import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  context: { params: Promise<{ contractId: string }> },
) {
  try {
    const { contractId } = await context.params;

    const row = await prisma.contractFile.findFirst({
      where: { contractId },
      orderBy: { createdAt: 'desc' },
      select: { fileUrl: true, fileType: true, name: true },
    });

    if (!row) {
      return NextResponse.json(
        { error: 'Хавсралт олдсонгүй.' },
        { status: 404 },
      );
    }

    if (row.fileType !== FileType.PDF) {
      return NextResponse.json(
        { error: 'Зөвхөн PDF файлыг энд харуулна.' },
        { status: 415 },
      );
    }

    const { fileUrl } = row;
    let buffer: Buffer;

    if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) {
      const res = await fetch(fileUrl);
      if (!res.ok) {
        return NextResponse.json(
          { error: 'Файлыг татахад алдаа гарлаа.' },
          { status: 502 },
        );
      }
      buffer = Buffer.from(await res.arrayBuffer());
    } else {
      const relative = fileUrl.startsWith('/') ? fileUrl.slice(1) : fileUrl;
      const absPath = path.join(process.cwd(), 'public', relative);
      buffer = await readFile(absPath);
    }

    const safeName =
      row.name.replace(/[^\w.\- \u0400-\u04FF]/g, '_').trim() || 'contract.pdf';

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(safeName)}`,
        'Cache-Control': 'private, max-age=300',
      },
    });
  } catch (err) {
    console.error('Admin contract PDF', err);
    return NextResponse.json(
      {
        error:
          'PDF ачаалж чадсангүй. Файл сервер дээр байхгүй эсвэл зам буруу байж магадгүй.',
      },
      { status: 404 },
    );
  }
}
