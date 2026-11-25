// import type { Config } from 'drizzle-kit';

// export default {
//   schema: './src/db/schemas',
//   out: './migrations',
//   dialect: 'sqlite',
//   driver: 'd1-http',
// } satisfies Config;

import type { Config } from 'drizzle-kit';
import * as dotenv from 'dotenv';
dotenv.config(); // Ensure your .env variables are loaded

export default {
  schema: './src/db/schemas',
  out: './migrations',
  dialect: 'sqlite',
  driver: 'd1-http',
  dbCredentials: {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
    databaseId: 'bdafa81d-4a48-455d-ae52-e0254e05e8fd',
    token: process.env.CLOUDFLARE_D1_TOKEN!,
  },
} satisfies Config;
