// team3-service/src/app/api/battle/find-match/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@db/drizzle';
import { battles, battleQuestions, questions } from '@db/schemas/index';
import { cors } from '@utils/cors';
import crypto from 'crypto';

type QueueEntry = { userId: string; name: string; rank: string };
const queue: Record<string, QueueEntry[]> = {};

const publishToAbly = async (channel: string, event: string, data: any) => {
  const apiKey = process.env.ABLY_API_KEY!;
  await fetch(
    `https://rest.ably.io/channels/${encodeURIComponent(channel)}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(apiKey).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: event, data }),
    },
  );
};

export async function POST(req: NextRequest) {
  const body = (await req.json()) as QueueEntry;
  const { userId, name, rank } = body;

  if (!queue[rank]) queue[rank] = [];
  queue[rank] = queue[rank].filter((p) => p.userId !== userId);
  queue[rank].push({ userId, name, rank });

  if (queue[rank].length < 2) {
    const res = NextResponse.json({ status: 'waiting' });
    return cors(req, res);
  }

  const [player1, player2] = queue[rank].splice(0, 2);
  const DB = getDB();

  const allQuestions = await DB.select().from(questions);
  const picked = [...allQuestions].sort(() => Math.random() - 0.5).slice(0, 5);

  const battleId = crypto.randomUUID();

  await DB.insert(battles).values({
    id: battleId,
    player1Id: player1.userId,
    player2Id: player2.userId,
    createdAt: new Date().toISOString(),
  });

  await DB.insert(battleQuestions).values(
    picked.map((q) => ({
      battleId,
      questionId: q.id,
    })),
  );

  const matchData = {
    battleId,
    questions: picked,
    player1,
    player2,
  };

  await publishToAbly(`user:${player1.userId}`, 'matched', matchData);
  await publishToAbly(`user:${player2.userId}`, 'matched', matchData);

  const res = NextResponse.json({ status: 'matched', battleId });
  return cors(req, res);
}

export async function OPTIONS(req: NextRequest) {
  return cors(req, new Response(null, { status: 204 }));
}
