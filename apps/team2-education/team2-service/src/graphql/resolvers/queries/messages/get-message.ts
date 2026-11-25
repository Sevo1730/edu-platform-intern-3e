export const getMessages = async (
  _: any,
  { teacherId }: { teacherId: string },
  { db }: any
) => {
  return db.query(
    'SELECT id, teacher_id as teacherId, user_id as userId, user_name as userName, text, created_at as createdAt FROM messages WHERE teacher_id = ?',
    [teacherId]
  );
};