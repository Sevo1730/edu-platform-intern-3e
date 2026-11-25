// team3-web/src/app/api/clerk/webhook/route.ts
import { WebhookEvent } from '@clerk/nextjs/server';
import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/db/drizzle';
import { users } from '@/db';

export async function POST(req: NextRequest) {
  const payload: WebhookEvent = await req.json();

  if (payload.type === 'user.created') {
    const { id, first_name, last_name, email_addresses } = payload.data;

    const DB = getDB();

    await DB.insert(users).values({
      id,
      name:
        `${first_name ?? ''} ${last_name ?? ''}`.trim() ||
        email_addresses[0]?.email_address?.split('@')[0] ||
        'Brawler',
      rank: 'Rookie',
      xp: 0,
      coins: 0,
      wins: 0,
      accuracy: 0,
      streak: 0,
      createdAt: new Date().toISOString(),
    });

    console.log(` New user saved to DB: ${id}`);
  }

  return NextResponse.json({ ok: true });
}
