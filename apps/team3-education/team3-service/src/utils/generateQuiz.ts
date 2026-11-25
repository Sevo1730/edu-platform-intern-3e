// team3-service/src/utils/generateQuiz.ts
import OpenAI from 'openai';
import { getDB } from '@/db/drizzle';
import { questions } from '../db';
import { sql } from 'drizzle-orm';

const MAX_POOL = 50;
const BATCH_SIZE = 5;

export async function seedQuestions() {
  const DB = getDB();

  const countResult = await DB.select({ count: sql<number>`count(*)` }).from(
    questions,
  );
  const total = Number(countResult[0].count);

  console.log(`📊 Questions in DB: ${total}`);

  if (total >= MAX_POOL) {
    console.log('✅ Already seeded. Nothing to do.');
    return;
  }

  const needed = MAX_POOL - total;
  const batches = Math.ceil(needed / 10);
  const topics = [
    'mathematics',
    'computer science',
    'biology',
    'physics',
    'chemistry',
    'history',
    'geography',

    'literature',
  ];
  const allGenerated: any[] = [];

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  for (let i = 0; i < batches; i++) {
    const topic = topics[i % topics.length];
    console.log(`📦 Batch ${i + 1}/${batches} — ${topic}`);

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: `Generate 10 beginner quiz questions about ${topic} in mongolian.
Return ONLY raw JSON array, no markdown.
correctAnswer must be exactly: "A", "B", "C", or "D"

[
  {
    "question": "...",
    "optionA": "...",
    "optionB": "...",
    "optionC": "...",
    "optionD": "...",
    "correctAnswer": "A"
  }
]`,
        },
      ],
    });

    const content = response.choices?.[0]?.message?.content;
    if (!content) continue;

    try {
      const parsed = JSON.parse(content.replace(/```json|```/g, '').trim());
      if (Array.isArray(parsed)) allGenerated.push(...parsed);
    } catch {
      console.warn(`⚠️ Batch ${i + 1} parse failed, skipping`);
    }
  }

  // Insert in chunks of 10 to stay under D1's 100 variable limit
  const toInsert = allGenerated.slice(0, needed);
  const chunkSize = 10;
  let totalInserted = 0;

  for (let i = 0; i < toInsert.length; i += chunkSize) {
    const chunk = toInsert.slice(i, i + chunkSize);

    await DB.insert(questions).values(
      chunk.map((q: any) => ({
        id: crypto.randomUUID(),
        question: q.question,
        correctAnswer: q.correctAnswer,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
      })),
    );

    totalInserted += chunk.length;
    console.log(`💾 Inserted ${totalInserted}/${toInsert.length}`);
  }

  console.log(`✅ Inserted ${totalInserted} questions`);
}

export async function getQuestionsForBattle(): Promise<any[]> {
  const DB = getDB();

  const all = await DB.select().from(questions);

  if (all.length === 0) {
    console.warn('⚠️ No questions in DB! Run: bun nx run team3-service:seed');
    return [];
  }

  return [...all].sort(() => Math.random() - 0.5).slice(0, BATCH_SIZE);
}
