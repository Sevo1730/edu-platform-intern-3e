import { logbookEntries } from '../../../db/schemas';
import { eq } from 'drizzle-orm';

const mapLogbookEntry = (row: any) => ({
  id: row.id,
  userId: row.userId || row.user_id,
  title: row.title,
  subject: row.subject,
  content: row.content,
  createdAt: row.createdAt || row.created_at,
});

const addLogbookEntry = async (_: any, args: any, ctx: any) => {
  const result = await ctx.db
    .insert(logbookEntries)
    .values({
      id: crypto.randomUUID(),
      userId: args.userId,
      title: args.title,
      subject: args.subject,
      content: args.content,
      createdAt: new Date().toISOString(),
    })
    .returning();

  return mapLogbookEntry(result[0]);
};

const updateLogbookEntry = async (
  _: unknown,
  args: {
    id: string;
    title?: string;
    subject?: string;
    content?: string;
  },
  ctx: any,
) => {
  const updates: {
    title?: string;
    subject?: string;
    content?: string;
  } = {};

  if (typeof args.title !== 'undefined') {
    updates.title = args.title;
  }

  if (typeof args.subject !== 'undefined') {
    updates.subject = args.subject;
  }

  if (typeof args.content !== 'undefined') {
    updates.content = args.content;
  }

  const result = await ctx.db
    .update(logbookEntries)
    .set(updates)
    .where(eq(logbookEntries.id, args.id))
    .returning();

  return mapLogbookEntry(result[0]);
};

const deleteLogbookEntry = async (
  _: unknown,
  args: { id: string },
  ctx: any,
) => {
  const result = await ctx.db
    .delete(logbookEntries)
    .where(eq(logbookEntries.id, args.id))
    .returning();

  return mapLogbookEntry(result[0]);
};

export const logbookMutation = {
  addLogbookEntry,
  updateLogbookEntry,
  deleteLogbookEntry,
};