export const sendMessage = async (
  _: any,
  { teacherId, text }: { teacherId: string; text: string },
  { db }: any
) => {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await db.query(
    'INSERT INTO messages (id, teacher_id, user_id, user_name, text, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [id, teacherId, 'anonymous', 'Та', text, createdAt]
  );

  return { id, teacherId, userId: 'anonymous', userName: 'Та', text, createdAt };
};