// team3-web/src/lib/apollo-client.ts
import {
  ApolloClient,
  HttpLink,
  InMemoryCache,
  ApolloLink,
} from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

// Tell TypeScript that window.Clerk exists
declare global {
  interface Window {
    Clerk?: {
      session?: {
        getToken: () => Promise<string | null>;
      };
    };
  }
}

export const GRAPHQL_ENDPOINT = 'http://localhost:3000/api/graphql';

const authLink = setContext(async (_, { headers }) => {
  let token = null;
  try {
    token = await window.Clerk?.session?.getToken();
  } catch {
    // not in browser or not signed in
  }

  return {
    headers: {
      ...headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  };
});

const httpLink = new HttpLink({ uri: GRAPHQL_ENDPOINT });

export const makeApolloClient = () =>
  new ApolloClient({
    link: ApolloLink.from([authLink, httpLink]),
    cache: new InMemoryCache(),
  });
