import { getDB } from '@db/drizzle';
import { ChatSessionsTable } from '@db/schemas/chat-sessions';
import { ChatMessagesTable } from '@db/schemas/chat-messages';
import { TeachersTable } from '@db/schemas/teachers';
import { UsersTable } from '@db/schemas/users';
import { LessonsTable } from '@db/schemas/lessons';
import { callAI } from '@utils/ai';
import { and, eq } from 'drizzle-orm';

export const sendChatMessage = async (
  _: unknown,
  { teacherId, studentId, content }: { teacherId: string; studentId: string; content: string },
) => {
  const db = getDB();
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY not configured');

  let session = await db
    .select()
    .from(ChatSessionsTable)
    .where(and(eq(ChatSessionsTable.teacherId, teacherId), eq(ChatSessionsTable.studentId, studentId)))
    .get();

  if (!session) {
    const [newSession] = await db
      .insert(ChatSessionsTable)
      .values({ id: crypto.randomUUID(), teacherId, studentId })
      .returning();
    session = newSession;
  }

  const teacher = await db.select().from(TeachersTable).where(eq(TeachersTable.id, teacherId)).get();
  const teacherUser = await db.select().from(UsersTable).where(eq(UsersTable.id, teacherId)).get();
  const lessons = await db.select().from(LessonsTable).where(eq(LessonsTable.teacherId, teacherId)).all();

  const lessonSummary = lessons
    .map((l: typeof LessonsTable.$inferSelect) => `- [${l.label}] ${l.title}: ${l.description}`)
    .join('\n');

  const systemPrompt = `You are an AI teaching assistant for ${teacherUser?.name ?? 'this teacher'}.

TEACHER PROFILE:
- Subject: ${teacher?.subject ?? ''}
- Bio: ${teacher?.bio ?? ''}

AI CONFIGURATION (set by the teacher):
- Topic: ${teacher?.aiTopic ?? teacher?.subject ?? 'General subject'}
- Scope: ${teacher?.aiScope ?? 'All topics related to the subject'}
- Teaching approach: ${teacher?.aiApproach ?? 'Helpful and encouraging'}
- Target students: ${teacher?.aiTarget ?? 'All students'}
- Prerequisites: ${teacher?.aiPrerequisites ?? 'None'}

AVAILABLE LESSONS:
${lessonSummary || 'No lessons yet'}

INSTRUCTIONS:
- Only answer questions within the defined topic and scope above
- Use the teaching approach style described above
- Be concise, clear, and encouraging
- If a question is outside scope, politely redirect to relevant topics`;

  const history = await db
    .select()
    .from(ChatMessagesTable)
    .where(eq(ChatMessagesTable.sessionId, session.id))
    .all();

  const messages = [
    ...history.slice(-10).map((m: typeof ChatMessagesTable.$inferSelect) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user' as const, content },
  ];

  await db.insert(ChatMessagesTable).values({
    id: crypto.randomUUID(),
    sessionId: session.id,
    role: 'user',
    content,
  });

  const aiReply = await callAI(apiKey, systemPrompt, messages);

  const [savedReply] = await db
    .insert(ChatMessagesTable)
    .values({ id: crypto.randomUUID(), sessionId: session.id, role: 'assistant', content: aiReply })
    .returning();

  return { ...savedReply, createdAt: new Date(savedReply.createdAt * 1000).toISOString() };
};
