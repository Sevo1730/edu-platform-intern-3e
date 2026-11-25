import { logbookEntries as logbookEntriesTable } from '../../../db/schemas';
import { eq } from 'drizzle-orm';

const mapLogbookEntry = (row: any) => ({
  id: row.id,
  userId: row.userId || row.user_id,
  title: row.title,
  subject: row.subject,
  content: row.content,
  createdAt: row.createdAt || row.created_at,
});

export const logbookEntries = async (_: any, args: any, ctx: any) => {
  const results = await ctx.db
    .select()
    .from(logbookEntriesTable)
    .where(eq(logbookEntriesTable.userId, args.userId));

  return results.map(mapLogbookEntry);
};
