import { DB } from '@db/drizzle';
import { UsersTable } from '@db/schemas/users';
import type { MutationDeleteUserArgs } from '@generated';
import { eq } from 'drizzle-orm';

export const deleteUser = async (_: unknown, { id }: MutationDeleteUserArgs) => {
  const res = await DB.delete(UsersTable).where(eq(UsersTable.id, id)).returning();
  return res.length > 0;
};
