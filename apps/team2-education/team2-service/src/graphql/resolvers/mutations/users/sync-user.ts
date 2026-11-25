import { getDB } from '@db/drizzle';
import { UsersTable } from '@db/schemas/users';
import { TeachersTable } from '@db/schemas/teachers';
import { eq } from 'drizzle-orm';

type Args = {
  clerkId: string;
  name: string;
  email: string;
  role: string;
};

export const syncUser = async (_: unknown, { clerkId, name, email, role }: Args) => {
  const db = getDB();

  // Check if user already exists
  const existing = await db.select().from(UsersTable).where(eq(UsersTable.id, clerkId)).get();
  if (existing) return existing;

  // Create user in D1
  const [user] = await db
    .insert(UsersTable)
    .values({ id: clerkId, name, email, password: '', role: role as 'student' | 'teacher' })
    .returning();

  // If teacher, also create teacher record
  if (role === 'teacher') {
    const teacherExists = await db.select().from(TeachersTable).where(eq(TeachersTable.id, clerkId)).get();
    if (!teacherExists) {
      await db.insert(TeachersTable).values({
        id: clerkId,
        subject: '',
        bio: '',
        color: '#6366F1',
      });
    }
  }

  return user;
};
