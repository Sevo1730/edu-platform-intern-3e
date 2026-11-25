import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

export const drizzleProvider = () => {
  return drizzle(process.env.DB, { schema });
};
