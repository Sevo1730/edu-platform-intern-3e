// Local development adapter — talks to remote Cloudflare D1 via REST API
// Used when the D1 Workers binding (env.DB) is unavailable (next dev)

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID!;
const DATABASE_ID =
  process.env.CLOUDFLARE_DATABASE_ID ?? '76245730-2234-4373-b941-fa7c7374d684';
const TOKEN = process.env.CLOUDFLARE_D1_TOKEN!;
const BASE_URL = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`;

async function runQuery(sql: string, params: unknown[] = []) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sql, params }),
  });
  const data = (await res.json()) as {
    success: boolean;
    result: { results: unknown[]; meta: unknown }[];
    errors: { message: string }[];
  };
  if (!data.success)
    throw new Error(data.errors?.[0]?.message ?? 'D1 HTTP error');
  return data.result[0] ?? { results: [], meta: {} };
}

function makeStatement(sql: string, bound: unknown[] = []) {
  const stmt = {
    bind(...values: unknown[]) {
      return makeStatement(sql, values);
    },
    async first<T = unknown>(): Promise<T | null> {
      const { results } = await runQuery(sql, bound);
      return (results[0] as T) ?? null;
    },
    async all<T = unknown>(): Promise<{
      results: T[];
      meta: unknown;
      success: boolean;
    }> {
      const { results, meta } = await runQuery(sql, bound);
      return { results: results as T[], meta, success: true };
    },
    async run(): Promise<{ meta: unknown; success: boolean }> {
      const { meta } = await runQuery(sql, bound);
      return { meta, success: true };
    },
    async raw<T = unknown[]>(): Promise<T[]> {
      const { results } = await runQuery(sql, bound);
      if (results.length === 0) return [];
      const keys = Object.keys(results[0] as object);
      return results.map((row) =>
        keys.map((k) => (row as Record<string, unknown>)[k]),
      ) as T[];
    },
  };
  return stmt;
}

export function createD1HttpClient() {
  return {
    prepare(sql: string) {
      return makeStatement(sql);
    },
    async batch(statements: ReturnType<typeof makeStatement>[]) {
      return Promise.all(statements.map((s) => s.all()));
    },
    async exec(sql: string) {
      return runQuery(sql);
    },
    async dump(): Promise<ArrayBuffer> {
      return new ArrayBuffer(0);
    },
  };
}
