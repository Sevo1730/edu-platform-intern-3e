import { drizzle } from 'drizzle-orm/d1';
import { env } from 'cloudflare:workers';
import * as schema from './schema';

export const drizzleProvider = () => {
  return drizzle(env.DB, { schema });
};
