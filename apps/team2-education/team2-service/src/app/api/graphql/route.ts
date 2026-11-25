import { makeExecutableSchema } from '@graphql-tools/schema';
import { getDB } from '@db/drizzle';
import { resolvers } from '@resolvers/index';
import { typeDefs } from '@schema/index';
import { cors } from '@utils/cors';
import { errorResponse, jsonResponse } from '@utils/responses';
import { graphql } from 'graphql';
import { NextRequest } from 'next/server';

const schema = makeExecutableSchema({ typeDefs, resolvers });

type GraphqlRequest = {
  query: string;
  variables?: Record<string, unknown> | null;
  operationName?: string | null;
};

const graphqlHandler = async (req: NextRequest) => {
  const body = (await req.json()) as GraphqlRequest;
  const { query, variables, operationName } = body;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const env = (req as any).env ?? process.env;
  const db = getDB();

  try {
    const response = await graphql({
      schema,
      source: query,
      variableValues: variables ?? undefined,
      operationName,
      contextValue: { db, env },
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
