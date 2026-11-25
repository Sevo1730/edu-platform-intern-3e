import { UsersTable } from '@db/schemas/users';

export const createUser = async (
  _: unknown,
  { name, email, password, role = 'student' }: { name: string; email: string; password: string; role?: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) throw new Error('Database not available');
  const [row] = await db
    .insert(UsersTable)
    .values({ id: crypto.randomUUID(), name, email, password, role })
    .returning();
  return row;
};
