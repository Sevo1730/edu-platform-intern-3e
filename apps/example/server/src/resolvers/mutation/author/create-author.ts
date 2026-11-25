import { drizzleProvider } from '@/db';
import { MutationResolvers } from '../../../generated';
import { authorTable } from '@/db/schema/author.schema';

export const createAuthor: MutationResolvers['createAuthor'] = async (
  _,
  { input },
) => {
  const db = drizzleProvider();

  const [author] = await db
    .insert(authorTable)
    .values({
      firstName: input.firstName,
      lastName: input.lastName,
    })
    .returning();

  return author;
};
