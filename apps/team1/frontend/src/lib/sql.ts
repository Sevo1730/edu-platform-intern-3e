import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL тохируулагдаагүй байна.');
}

const globalForSql = globalThis as unknown as {
  sql: ReturnType<typeof postgres> | undefined;
};

export const sql =
  globalForSql.sql ??
  postgres(connectionString, {
    ssl: 'require',
  });

if (process.env.NODE_ENV !== 'production') {
  globalForSql.sql = sql;
}

export default sql;
