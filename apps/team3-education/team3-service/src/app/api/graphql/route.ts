import { makeExecutableSchema } from '@graphql-tools/schema';
import { getDB } from '@db/drizzle';
import { resolvers } from '@resolvers/index';
import { typeDefs } from '@schema/index';
import { cors } from '@utils/cors';
import { errorResponse, jsonResponse } from '@utils/responses';
import { graphql } from 'graphql';
import { NextRequest } from 'next/server';
import { createClerkClient } from '@clerk/nextjs/server';

const clerk = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY!,
});

const schema = makeExecutableSchema({ typeDefs, resolvers });

type GraphqlRequest = {
  query: string;
  variables?: Record<string, unknown> | null;
  operationName?: string | null;
};

// team3-service/src/app/api/graphql/route.ts
const graphqlHandler = async (req: NextRequest) => {
  const body = (await req.json()) as GraphqlRequest;
  const { query, variables, operationName } = body;

  const env = (req as any).env ?? process.env;
  const db = getDB();

  let userId: string | null = null;
  try {
    const authHeader = req.headers.get('authorization') ?? '';
    console.log('auth header:', authHeader.slice(0, 30)); // log first 30 chars

    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (token) {
      // JWT payload is base64 encoded in the middle part
      const payload = JSON.parse(
        Buffer.from(token.split('.')[1], 'base64').toString(),
      );
      userId = payload.sub ?? null;
      console.log('userId from JWT:', userId);
    } else {
      console.log('No token in header');
    }
  } catch (e) {
    console.log('JWT parse failed:', e);
  }

  try {
    const response = await graphql({
      schema,
      source: query,
      variableValues: variables ?? undefined,
      operationName,
      contextValue: { db, env, userId },
    });
    return jsonResponse(response);
  } catch (e) {
    console.error(e);
    return errorResponse(400, String(e));
  }
};

const handler = async (req: NextRequest) => {
  let res: Response;

  if (req.method !== 'POST') {
    res = Response.redirect(
      `https://studio.apollographql.com/sandbox/explorer?endpoint=${req.url}`,
      302,
    );
  } else {
    res = await graphqlHandler(req);
  }

  return cors(req, res);
};

export const GET = handler;
export const POST = handler;
export const OPTIONS = handler;
