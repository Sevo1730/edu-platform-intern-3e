import { DB } from '@db/drizzle';
import { UsersTable } from '@db/schemas/users';
import type { QueryUserArgs } from '@generated';
import { eq } from 'drizzle-orm';

export const user = async (_: unknown, { id }: QueryUserArgs) => {
  const [row] = await DB.select().from(UsersTable).where(eq(UsersTable.id, id)).limit(1);
  return row ?? null;
};
