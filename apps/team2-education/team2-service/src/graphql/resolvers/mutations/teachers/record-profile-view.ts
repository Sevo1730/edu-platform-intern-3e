import { ProfileViewsTable } from '@db/schemas/profile-views';

export const recordProfileView = async (
  _: unknown,
  { teacherId }: { teacherId: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db || !teacherId) return false;
  try {
    await db.insert(ProfileViewsTable).values({ id: crypto.randomUUID(), teacherId }).run();
  } catch {
    return false;
  }
  return true;
};
