// team3-service/src/app/api/ably/route.ts
export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get('userId');
  if (!userId)
    return NextResponse.json({ error: 'No userId' }, { status: 401 });

  const apiKey = process.env.ABLY_API_KEY!;

  // Call Ably REST API directly — no SDK needed
  const res = await fetch(
    `https://rest.ably.io/keys/${apiKey.split(':')[0]}/requestToken`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(apiKey).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        clientId: userId,
        capability: JSON.stringify({ '*': ['*'] }),
        ttl: 3600000,
      }),
    },
  );

  const token = await res.json();
  return NextResponse.json(token);
}
