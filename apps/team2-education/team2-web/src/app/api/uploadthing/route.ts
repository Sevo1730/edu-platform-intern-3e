import { createRouteHandler } from 'uploadthing/next';
import { NextRequest } from 'next/server';
import { ourFileRouter } from './core';

export const runtime = 'nodejs';

declare const globalThis: { __utHandlers?: ReturnType<typeof createRouteHandler> };

// Prevent double-initialization when Turbopack recompiles the module during a long-running request
const handlers = globalThis.__utHandlers ?? (globalThis.__utHandlers = createRouteHandler({ router: ourFileRouter }));

export async function GET(req: NextRequest) {
  return handlers.GET(req);
}

export async function POST(req: NextRequest) {
  return handlers.POST(req);
}
