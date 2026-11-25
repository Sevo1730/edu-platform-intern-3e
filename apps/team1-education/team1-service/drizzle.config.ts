/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { defineConfig } from 'drizzle-kit';
import 'dotenv/config';

export default defineConfig({
  dialect: 'sqlite',
  driver: 'd1-http',
  dbCredentials: {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
    databaseId: process.env.CLOUDFLARE_DATABASE_ID!,
    token: '',
  },
  verbose: true,
  schema: './apps/team1-education/team1-service/src/db/schemas/index.ts',
  out: './apps/team1/team1-service/drizzle',
  breakpoints: false,
  migrations: {
    prefix: 'timestamp',
    table: '_drizzle_migrations__',
  },
});
