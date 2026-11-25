import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ videoId: string }> },
) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY тохируулагдаагүй байна.' },
        { status: 500 },
      );
    }

    const { videoId } = await params;
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const video = await openai.videos.retrieve(videoId);

    return NextResponse.json(
      {
        videoId: video.id,
        status: video.status,
        progress: video.progress ?? 0,
        videoUrl:
          video.status === 'completed'
            ? `/api/problem-video/content/${video.id}`
            : null,
      },
      { status: 200 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('problem-video-status:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
