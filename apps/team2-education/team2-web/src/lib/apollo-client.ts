import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client';
import { onError } from '@apollo/client/link/error';
import { setContext } from '@apollo/client/link/context';

const GRAPHQL_URL =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:4000/api/graphql';

// ── HTTP Link ─────────────────────────────────────────────────────────────────
const httpLink = createHttpLink({
  uri: GRAPHQL_URL,
});

// ── Auth Link: attach token to every request ──────────────────────────────────
const authLink = setContext((_, { headers }) => {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;

  return {
    headers: {
      ...headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  };
});

// ── Error Link ────────────────────────────────────────────────────────────────
const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) {
    graphQLErrors.forEach(({ message, locations, path }) => {
      console.error(`[GraphQL error] Message: ${message} | Path: ${path}`);
      if (message === 'UNAUTHENTICATED') {
        localStorage.removeItem('auth_token');
        window.location.href = '/login';
      }
    });
  }
  if (networkError) {
    console.error(`[Network error]: ${networkError}`);
  }
});

// ── Cache ─────────────────────────────────────────────────────────────────────
const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        teachers: {
          merge(_, incoming) {
            return incoming;
          },
        },
      },
    },
  },
});

// ── Client (singleton for client components) ──────────────────────────────────
let apolloClient: ApolloClient<unknown> | null = null;

export function getApolloClient() {
  if (!apolloClient) {
    apolloClient = new ApolloClient({
      link: from([errorLink, authLink, httpLink]),
      cache,
      defaultOptions: {
        watchQuery: { fetchPolicy: 'cache-and-network' },
      },
    });
  }
  return apolloClient;
}
