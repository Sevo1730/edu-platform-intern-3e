import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(request: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY тохируулагдаагүй байна.' },
        { status: 500 },
      );
    }

    const { problem, mbtiType, explanation } = await request.json();

    if (!problem || typeof problem !== 'string') {
      return NextResponse.json(
        { error: 'Бодлого олдсонгүй.' },
        { status: 400 },
      );
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const prompt = `
Create a short educational math explainer video.

Student MBTI type: ${mbtiType || 'INFJ'}

Problem:
${problem}

Explanation goal:
${explanation || 'Explain the problem visually and simply.'}

Video style:
- clean educational animation
- no real people
- no copyrighted characters
- show symbols, arrows, diagrams, and step-by-step visual reasoning
- make it suitable for a student under 18
- keep it calm and easy to follow
`;

    const video = await openai.videos.create({
      model: 'sora-2',
      size: '1280x720',
      seconds: '8',
      prompt,
    });

    return NextResponse.json(
      {
        videoId: video.id,
        status: video.status,
        progress: video.progress ?? 0,
      },
      { status: 200 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('problem-video:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
