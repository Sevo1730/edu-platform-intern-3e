import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { MbtiAnswer } from '../../mbti/components/mbti-test-questions';

const systemPrompt = `Чи MBTI-style personality test-ийн үр дүн тайлбарладаг туслах.

Чухал:
- Энэ нь албан ёсны MBTI онош биш, informal self-reflection test гэдгийг хэл.
- Хариулт бүр -2, -1, 0, 1, 2 гэсэн зөвшөөрөх түвшинтэй.
- Асуултууд 16 personalities маягийн холимог асуултууд тул үр дүнг хатуу онош биш, давамгай хандлага гэж тайлбарла.
- Монгол хэлээр, товч бөгөөд ойлгомжтой хариул.

Гаралт:
1. Магадлалтай personality type.
2. 4-6 өгүүлбэртэй тайлбар.
3. Давуу талууд.
4. Анхаарах сул талууд.
5. Суралцах болон багтай ажиллах зөвлөгөө.`;

const validAnswerValues = new Set([-2, -1, 0, 1, 2]);

export async function POST(request: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY тохируулагдаагүй байна.' },
        { status: 500 },
      );
    }

    const { answers } = (await request.json()) as { answers?: MbtiAnswer[] };

    if (!Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json(
        { error: 'answers массив илгээнэ үү.' },
        { status: 400 },
      );
    }

    const hasInvalidAnswer = answers.some(
      (answer) =>
        typeof answer.question !== 'string' ||
        !validAnswerValues.has(answer.value),
    );

    if (hasInvalidAnswer) {
      return NextResponse.json(
        { error: 'answers дотор зөвхөн -2, -1, 0, 1, 2 утга авна.' },
        { status: 400 },
      );
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: JSON.stringify({ answers }, null, 2),
        },
      ],
      temperature: 0.5,
    });

    const message = response.choices[0]?.message?.content;

    if (!message) {
      throw new Error('AI-аас хоосон хариу ирлээ.');
    }

    return NextResponse.json({ message }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('mbti:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
