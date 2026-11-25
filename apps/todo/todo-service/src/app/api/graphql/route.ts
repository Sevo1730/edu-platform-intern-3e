import { makeExecutableSchema } from '@graphql-tools/schema';
import { resolvers } from '@resolvers/index';
import { typeDefs } from '@schema/index';
import { cors } from '@utils/cors';
import { errorResponse, jsonResponse } from '@utils/responses';
import { graphql, GraphQLSchema } from 'graphql';
import { NextRequest, NextResponse } from 'next/server';

type GraphqlRequest = {
  query: string;
  variables?: Record<string, unknown> | null;
  operationName?: string | null;
};

export const runtime = 'edge';

const schema: GraphQLSchema = makeExecutableSchema({ typeDefs, resolvers });

const graphqlHandler = async (req: NextRequest) => {
  const body = (await req.json()) as GraphqlRequest;
  const { query, variables, operationName } = body;

  try {
    const response = await graphql({
      schema,
      source: query,
      variableValues: variables,
      operationName,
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
    res = NextResponse.redirect(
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
