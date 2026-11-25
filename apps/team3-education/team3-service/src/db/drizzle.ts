// import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schemas';
import { env } from 'process';
import { createD1HttpClient } from './d1-http';

export const runtime = 'edge';

export const getDB = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const workerDB = (env as any).DB;
  // In local dev the Workers binding is unavailable — fall back to HTTP client
  const driver = workerDB ?? createD1HttpClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return drizzle(driver as any, { schema });
};
