import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';
import { resolve } from 'path';

config({ path: resolve(__dirname, '.dev.vars') });

export default defineConfig({
  dialect: 'sqlite',
  driver: 'd1-http',
  verbose: true,
  schema: 'apps/example/server/src/db/schema/index.ts',
  out: 'apps/example/server/drizzle',
  breakpoints: false,
  schemaFilter: ['public'],
  tablesFilter: ['*', '!_cf_KV'],
  migrations: {
    prefix: 'timestamp',
    table: '__drizzle_migrations__',
  },
  dbCredentials: {
    accountId: '2bb98d59cb5e0bc8e0def85db4ae70e0',
    databaseId: 'fe4283a4-888b-4591-98a3-a70799023b76',
    token: 'avyppsFQ2TgzD69CC7J0od1ac4JTt37miQp_muS_',
  },
});
