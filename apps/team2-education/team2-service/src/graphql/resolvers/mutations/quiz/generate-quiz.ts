import { QuizzesTable } from '@db/schemas/quizzes';
import { QuizQuestionsTable } from '@db/schemas/quiz-questions';
import { callAI } from '@utils/ai';
import { and, eq } from 'drizzle-orm';

type GeneratedQuestion = {
  question: string;
  options: string[];
  correctAnswer: string;
};

export const generateQuiz = async (
  _: unknown,
  { teacherId, label, context }: { teacherId: string; label: string; context: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db, env }: any
) => {
  if (!db) throw new Error('Database not available');
  const apiKey = env?.OPENAI_API_KEY ?? process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY not configured');

  const existing = await db
    .select()
    .from(QuizzesTable)
    .where(and(eq(QuizzesTable.teacherId, teacherId), eq(QuizzesTable.label, label)))
    .get();
  if (existing) {
    await db.delete(QuizQuestionsTable).where(eq(QuizQuestionsTable.quizId, existing.id));
    await db.delete(QuizzesTable).where(eq(QuizzesTable.id, existing.id));
  }

  const prompt = `You are generating a multiple-choice quiz for the topic "${label}".

The teacher describes what students should have learned:
"${context}"

Generate exactly 5 multiple-choice questions based on the above learning objectives. Return ONLY a valid JSON array:
[
  {
    "question": "...",
    "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
    "correctAnswer": "A. ..."
  }
]
No extra text, only JSON.`;

  const aiResponse = await callAI(apiKey, 'You are a quiz generator. Return only valid JSON.', [
    { role: 'user', content: prompt },
  ]);

  let questions: GeneratedQuestion[];
  try {
    const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
    questions = JSON.parse(jsonMatch ? jsonMatch[0] : aiResponse) as GeneratedQuestion[];
  } catch {
    throw new Error('Failed to parse AI quiz response');
  }

  const quizId = crypto.randomUUID();
  const [quiz] = await db
    .insert(QuizzesTable)
    .values({ id: quizId, teacherId, label, title: `${label} - Quiz` })
    .returning();

  const savedQuestions = await Promise.all(
    questions.map(async (q) => {
      const [row] = await db
        .insert(QuizQuestionsTable)
        .values({ id: crypto.randomUUID(), quizId, question: q.question, options: JSON.stringify(q.options), correctAnswer: q.correctAnswer })
        .returning();
      return { ...row, options: q.options };
    })
  );

  return { ...quiz, createdAt: new Date(quiz.createdAt * 1000).toISOString(), questions: savedQuestions };
};