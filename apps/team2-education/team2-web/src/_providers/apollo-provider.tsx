'use client';

import { ApolloProvider } from '@apollo/client';
import { PropsWithChildren, useMemo } from 'react';
import { getApolloClient } from '@/lib/apollo-client';

export const ApolloClientProvider = ({ children }: PropsWithChildren) => {
  const client = useMemo(() => getApolloClient(), []);
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
};
