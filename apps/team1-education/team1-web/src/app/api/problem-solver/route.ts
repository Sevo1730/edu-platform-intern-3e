import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const systemPrompt = `
Чи бол сурагчийн бодлогыг тухайн хүний MBTI төрөлд тохируулж тайлбарладаг math tutor.

Оролт:
- problem: сурагчийн бичиж оруулсан бодлого эсвэл нэмэлт тайлбар
- image: бодлогын screenshot эсвэл зураг байж болно
- mbtiType: сурагчийн MBTI төрөл. Жишээ: INTJ, ENFP, ISFJ

Чиний зорилго:
1. Бодлогыг хүн ойлгохоор энгийнээр тайлбарла.
1a. Хэрэв зураг дагалдсан бол зурагнаас бодлогыг эхэлж ойлгож ав.
2. "Understand" хэсэгт бодлого яг юу асууж байгааг тайлбарла.
3. MBTI төрөлд нь тохируулж ямар хэлбэрээр сурахад илүү тохирохыг сонго:
   - video
   - image
   - audio
   - interactive
   - text
4. Яагаад тэр хэлбэр тохирохыг товч тайлбарла.
5. Бодлогыг алхам алхмаар бод.
6. Хариугаа заавал JSON object хэлбэрээр буцаа.

MBTI learning guidance:
- INTJ, INTP: text, image. Бүтэцтэй тайлбар, схем, логик холбоос сайн.
- ENTJ, ESTJ: text, interactive. Checklist, алхам, зорилготой даалгавар сайн.
- ENTP, ENFP: audio, interactive, video. Яриа, хэлэлцүүлэг, туршилт сайн.
- INFJ, INFP: text, image. Утга холбоо, жишээ, зураглал сайн.
- ENFJ, ESFJ: audio, interactive. Яриа, хамт тайлбарлах, guided learning сайн.
- ISTJ, ISFJ: text. Дараалсан заавар, жишээ, давталт сайн.
- ISTP, ESTP: video, interactive. Шууд үзээд турших, бодит дасгал сайн.
- ISFP, ESFP: video, image, interactive. Дүрслэл, туршлага, хамт хийх сайн.

JSON format:
{
  "title": "short title",
  "tag": "Algebra | Geometry | Calculus | Logic | Other",
  "recommendedMode": "video | image | audio | interactive | text",
  "recommendedReason": "Яагаад энэ MBTI төрөлд энэ хэлбэр хамгийн тохиромжтойг 1-2 өгүүлбэрээр тайлбарла.",
  "learningModes": {
    "video": "Видео хэлбэрээр тайлбарлавал ямар дарааллаар, ямар дүрслэлтэй үзүүлэхийг тайлбарла.",
    "image": "Зураг, схем, diagram хэлбэрээр яаж тайлбарлахыг тайлбарла.",
    "audio": "Яриа сонсож байгаа мэтээр яаж тайлбарлахыг бич.",
    "interactive": "Хэрэглэгч өөрөө оролцож, алхам алхмаар турших байдлаар яаж сурахыг тайлбарла.",
    "text": "Бичгэн тайлбар хэлбэрээр ойлгомжтой, бүтэцтэй тайлбарла."
  },
  "steps": [
    {
      "phase": "understand",
      "label": "Understand",
      "content": "..."
    },
    {
      "phase": "break down",
      "label": "Break Down",
      "content": "..."
    },
    {
      "phase": "solve",
      "label": "Solve",
      "content": "..."
    },
    {
      "phase": "check",
      "label": "Check",
      "content": "..."
    },
    {
      "phase": "practice",
      "label": "Practice",
      "content": "..."
    }
  ]
}

Заавал бүх 5 learningModes-ийг бөглө.
recommendedMode нь mbtiType-д хамгийн тохирох нэг mode байна.
Зөвхөн JSON буцаа. Markdown битгий ашигла.


Зөвхөн JSON буцаа. Markdown битгий ашигла.
`;

export async function POST(request: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY тохируулагдаагүй байна.' },
        { status: 500 },
      );
    }

    const body = await request.json();
    const { problem, mbtiType, imageDataUrl } = body;

    if (
      (!problem || typeof problem !== 'string' || !problem.trim()) &&
      (!imageDataUrl || typeof imageDataUrl !== 'string')
    ) {
      return NextResponse.json(
        { error: 'Бодлого эсвэл зураг оруулна уу.' },
        { status: 400 },
      );
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const userContent = [
      {
        type: 'text' as const,
        text: JSON.stringify(
          {
            problem:
              problem?.trim() ||
              'No typed text was provided. Infer the math problem from the uploaded image.',
            mbtiType: mbtiType || 'INFJ',
            hasImage: Boolean(imageDataUrl),
          },
          null,
          2,
        ),
      },
      ...(imageDataUrl
        ? [
            {
              type: 'image_url' as const,
              image_url: {
                url: imageDataUrl,
              },
            },
          ]
        : []),
    ];

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: userContent,
        },
      ],
      temperature: 1,
    });

    const responseText = response.choices[0].message.content;

    if (!responseText) {
      throw new Error('AI-аас хоосон хариу ирлээ.');
    }

    const aiResult = JSON.parse(responseText);

    return NextResponse.json(aiResult, { status: 200 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('problem-solver:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
