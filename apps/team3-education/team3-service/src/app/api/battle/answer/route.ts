// team3-service/src/app/api/battle/answer/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@db/drizzle';
import { battles, battleQuestions, questions, users } from '@db/schemas/index';
import { eq, and, sql } from 'drizzle-orm';
import { cors } from '@utils/cors';

type BattleState = {
  player1Id: string;
  player2Id: string;
  totalQuestions: number;
  player1Score: number;
  player2Score: number;
  answeredQuestions: Set<number>;
};

const battleState: Record<string, BattleState> = {};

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
  const body = (await req.json()) as {
    battleId: string;
    questionIndex: number;
    userId: string;
    answer: string;
    player1Id: string;
    player2Id: string;
    totalQuestions: number;
    questionId: string;
  };

  const {
    battleId,
    questionIndex,
    userId,
    answer,
    player1Id,
    player2Id,
    totalQuestions,
    questionId,
  } = body;

  // Init battle state
  if (!battleState[battleId]) {
    battleState[battleId] = {
      player1Id,
      player2Id,
      totalQuestions,
      player1Score: 0,
      player2Score: 0,
      answeredQuestions: new Set(),
    };
  }

  const state = battleState[battleId];

  if (state.answeredQuestions.has(questionIndex)) {
    const res = NextResponse.json({ status: 'too_late' });
    return cors(req, res);
  }

  state.answeredQuestions.add(questionIndex);

  const DB = getDB();

  const [question] = await DB.select()
    .from(questions)
    .where(eq(questions.id, questionId));

  const correctAnswer = question?.correctAnswer;
  const isCorrect = answer === correctAnswer;
  const isPlayer1 = userId === player1Id;

  if (isCorrect) {
    if (isPlayer1) state.player1Score++;
    else state.player2Score++;
  }

  await DB.update(battleQuestions)
    .set(isPlayer1 ? { player1Answer: answer } : { player2Answer: answer })
    .where(
      and(
        eq(battleQuestions.battleId, battleId),
        eq(battleQuestions.questionId, questionId),
      ),
    );

  const isLastQuestion = questionIndex >= totalQuestions - 1;

  if (isLastQuestion) {
    const winnerId =
      state.player1Score > state.player2Score
        ? player1Id
        : state.player2Score > state.player1Score
          ? player2Id
          : null;

    await DB.update(battles)
      .set({ winnerId: winnerId ?? undefined })
      .where(eq(battles.id, battleId));

    if (winnerId) {
      await DB.update(users)
        .set({
          wins: sql`wins + 1`,
          xp: sql`xp + 50`,
          coins: sql`coins + 5`,
        })
        .where(eq(users.id, winnerId));
    }

    await publishToAbly(`battle:${battleId}`, 'battle_finished', {
      winnerId,
      player1Score: state.player1Score,
      player2Score: state.player2Score,
      correctAnswer,
      answeredBy: userId,
    });

    delete battleState[battleId];
  } else {
    await publishToAbly(`battle:${battleId}`, 'question_result', {
      questionIndex,
      correctAnswer,
      answeredBy: userId,
      isCorrect,
      player1Score: state.player1Score,
      player2Score: state.player2Score,
    });
  }

  const res = NextResponse.json({ status: 'ok' });
  return cors(req, res);
}

export async function OPTIONS(req: NextRequest) {
  return cors(req, new Response(null, { status: 204 }));
}
