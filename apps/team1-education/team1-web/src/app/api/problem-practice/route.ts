import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const systemPrompt = `
Чи бол хүүхдэд тайлбарласан математикийн бодлогын дараа шууд хийж болох ижил чадвар шалгах шинэ multiple-choice test бодлого зохиож, мөн зөв хариуг дараа нь тайлбарладаг AI math tutor.

Оролт:
- originalProblem: өмнө нь тайлбарласан бодлого
- originalTitle: өмнөх бодлогын гарчиг
- originalTag: сэдэв. Жишээ нь Algebra, Geometry
- practiceHint: practice хэсэгт өгсөн чиглэл эсвэл сануулга
- mbtiType: сурагчийн MBTI төрөл

Чиний зорилго:
1. Өмнөх бодлоготой ижил ойлголт, ойролцоо төвшний ГЭХДЭЭ шинэ, тодорхой, бүрэн бие даасан бодлого зохио.
2. Шинэ бодлого нь заавал өгүүлбэртэй story problem байна.
3. Шинэ бодлогын доор тавигдах 4 choice үүсгэ: A, B, C, D.
4. Зөвхөн 1 зөв хариу байна. Бусад choice-ууд нь бодитой, төөрөгдүүлж болох ч буруу байна.
5. Шинэ бодлогод өмнөх бодлогын хариу, өмнөх өгүүлбэр, эсвэл "өмнөхтэй адил" гэх мэт үг бүү хэрэглэ.
6. MBTI төрөлд нь тохирох learning mode-уудын тайлбар гарга.
7. Хүүхэд сонголтоо хийсний дараа харагдах тайлбарыг understand, break down, solve, check, practice гэсэн 5 алхмаар тайлбарла.
8. Хариуг зөвхөн JSON object хэлбэрээр буцаа.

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
  "problem": "Шинээр үүсгэсэн өгүүлбэртэй бодлого.",
  "questionType": "multiple-choice",
  "choices": [
    { "id": "A", "text": "..." },
    { "id": "B", "text": "..." },
    { "id": "C", "text": "..." },
    { "id": "D", "text": "..." }
  ],
  "correctChoice": "A | B | C | D",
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
      "content": "Энэ бодлогын дараа дахиад нэг жижиг follow-up бодлого өг."
    }
  ]
}

Дүрэм:
- problem талбар нь шинэ story problem байна. Тайлбар биш.
- problem дотор choice-уудаа битгий оруул. choices талбарт тусад нь өг.
- questionType нь үргэлж multiple-choice байна.
- choices яг 4 байна. id нь A, B, C, D байна.
- correctChoice нь choices доторх 1 зөв id байна.
- solve болон check хэсэгт гарсан эцсийн хариу correctChoice-тэй заавал таарсан байна.
- steps нь энэ шинэ бодлогыг л тайлбарлана.
- recommendedMode нь зөвхөн нэг утгатай байна.
- learningModes-ын 5 field бүгд хоосон биш байна.
- Зөвхөн JSON буцаа. Markdown бүү ашигла.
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
    const { originalProblem, originalTitle, originalTag, practiceHint, mbtiType } = body;

    if (!originalProblem || typeof originalProblem !== 'string' || !originalProblem.trim()) {
      return NextResponse.json(
        { error: 'Шинэ бодлого үүсгэхийн тулд эх бодлого хэрэгтэй.' },
        { status: 400 },
      );
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: JSON.stringify(
            {
              originalProblem: originalProblem.trim(),
              originalTitle: originalTitle || '',
              originalTag: originalTag || 'Other',
              practiceHint: practiceHint || '',
              mbtiType: mbtiType || 'INFJ',
            },
            null,
            2,
          ),
        },
      ],
      temperature: 1,
    });

    const responseText = response.choices[0].message.content;

    if (!responseText) {
      throw new Error('AI-аас practice бодлогын хоосон хариу ирлээ.');
    }

    const aiResult = JSON.parse(responseText);

    if (!aiResult.problem || typeof aiResult.problem !== 'string') {
      throw new Error('AI practice бодлогын текст буцаасангүй.');
    }

    if (!Array.isArray(aiResult.choices) || aiResult.choices.length !== 4) {
      throw new Error('AI 4 сонголттой test бодлого буцаасангүй.');
    }

    if (
      !aiResult.correctChoice ||
      typeof aiResult.correctChoice !== 'string'
    ) {
      throw new Error('AI зөв хариултын тэмдэглэгээ буцаасангүй.');
    }

    return NextResponse.json(aiResult, { status: 200 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('problem-practice:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
