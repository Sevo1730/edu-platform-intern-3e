import { NextRequest } from 'next/server';
import OpenAI from 'openai';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ videoId: string }> },
) {
  if (!process.env.OPENAI_API_KEY) {
    return new Response('OPENAI_API_KEY тохируулагдаагүй байна.', {
      status: 500,
    });
  }

  const { videoId } = await params;
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const content = await openai.videos.downloadContent(videoId);

  return new Response(content.body, {
    status: 200,
    headers: {
      'Content-Type': 'video/mp4',
      'Cache-Control': 'no-store',
    },
  });
}
