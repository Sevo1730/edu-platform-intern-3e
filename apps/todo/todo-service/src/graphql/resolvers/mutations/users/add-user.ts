import { DB } from '@db/drizzle';
import { UsersTable } from '@db/schemas/users';
import type { MutationAddUserArgs } from '@generated';

export const addUser = async (_: unknown, { name, email }: MutationAddUserArgs) => {
  const [row] = await DB.insert(UsersTable)
    .values({ id: crypto.randomUUID(), name, email })
    .returning();
  return row;
};
