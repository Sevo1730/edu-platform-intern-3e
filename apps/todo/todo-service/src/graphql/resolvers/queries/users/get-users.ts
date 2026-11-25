import { DB } from '@db/drizzle';
import { UsersTable } from '@db/schemas/users';

export const users = async () => DB.select().from(UsersTable).all();
