// team3-web/src/_providers/apollo-provider.tsx
'use client';

import {
  ApolloClient,
  ApolloLink,
  ApolloProvider,
  HttpLink,
  InMemoryCache,
} from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { useAuth } from '@clerk/nextjs';
import { PropsWithChildren, useMemo } from 'react';

export const GRAPHQL_ENDPOINT = 'http://localhost:3000/api/graphql';

type Props = PropsWithChildren<{ token?: string | null }>;

export const ApolloClientProvider = ({
  children,
  token: initialToken,
}: Props) => {
  const { getToken } = useAuth();

  const client = useMemo(() => {
    const authLink = setContext(async (_, { headers }) => {
      // Try fresh token from hook first, fall back to server-provided token
      let token = null;
      try {
        token = await getToken();
      } catch {
        token = initialToken ?? null;
      }

      console.log('🔑 sending token:', token ? 'exists' : 'NULL');

      return {
        headers: {
          ...headers,
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
      };
    });

    const httpLink = new HttpLink({ uri: GRAPHQL_ENDPOINT });

    return new ApolloClient({
      link: ApolloLink.from([authLink, httpLink]),
      cache: new InMemoryCache(),
    });
  }, [getToken, initialToken]);

  return <ApolloProvider client={client}>{children}</ApolloProvider>;
};
