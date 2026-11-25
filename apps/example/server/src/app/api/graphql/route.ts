import { startServerAndCreateNextHandler } from '@as-integrations/next';
import { ApolloServer } from '@apollo/server';
import { typeDefs } from '../../../schemas';
import { resolvers } from '../../../resolvers';

import { Context } from '@apollo/client';

export const corsPlugin = {
  requestDidStart: async () => {
    return {
      willSendResponse: async (context: Context) => {
        context.response.http.headers.set('Access-Control-Allow-Origin', '*');
        context.response.http.headers.set(
          'Access-Control-Allow-Methods',
          'GET, POST, OPTIONS',
        );
        context.response.http.headers.set(
          'Access-Control-Allow-Headers',
          'Content-Type, Authorization, x-internal-auth',
        );
      },
    };
  },
};

const server = new ApolloServer({
  resolvers,
  typeDefs,
  plugins: [corsPlugin],
});

const handler = startServerAndCreateNextHandler(server);

export async function OPTIONS() {
  return Response.json(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers':
        'Content-Type, Authorization, x-internal-auth',
    },
  });
}

export { handler as GET, handler as POST };
