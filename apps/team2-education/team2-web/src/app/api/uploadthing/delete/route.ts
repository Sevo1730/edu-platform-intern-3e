import { UTApi } from 'uploadthing/server';
import { NextRequest, NextResponse } from 'next/server';

const utapi = new UTApi();

export async function DELETE(req: NextRequest) {
  const { url } = await req.json() as { url: string };
  if (!url) return NextResponse.json({ error: 'url required' }, { status: 400 });

  // URL-аас file key задлах: https://utfs.io/f/<key> эсвэл https://ufs.sh/f/<key>
  const key = url.split('/f/').at(-1);
  if (!key) return NextResponse.json({ error: 'invalid url' }, { status: 400 });

  await utapi.deleteFiles(key);
  return NextResponse.json({ success: true });
}
