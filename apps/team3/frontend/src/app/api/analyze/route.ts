import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

// [API] POST /api/analyze — receives { text } and returns { summary: string }.
export async function POST(request: NextRequest) {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API;
  if (!apiKey) {
    return NextResponse.json({ error: 'Gemini API key is not configured' }, { status: 500 });
  }

  try {
    // [API] Read transcript from request body
    const { text } = (await request.json()) as { text?: string };
    const transcript = typeof text === 'string' ? text.trim() : '';
    if (!transcript) {
      return NextResponse.json({ error: 'No transcript provided' }, { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: transcript,
      config: {
        systemInstruction:
          'Та өгөгдсөн хурлын бичвэрийг уншиж, товч, ойлгомжтой дүгнэлтийг Монгол хэл дээр ЗӨВХӨН ЭНГИЙН ТЕКСТ хэлбэрээр буцаа. JSON, markdown, код блок, жагсаалт, тэмдэгт ашиглахгүй. 1–3 догол мөрөөр бичнэ үү.',
      },
    });

    const summary = (response.text ?? '').trim();

    // [API] Respond with plain-string summary
    return NextResponse.json({ summary });
  } catch (error) {
    console.error('analyze route error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Analysis failed' },
      { status: 500 },
    );
  }
}
