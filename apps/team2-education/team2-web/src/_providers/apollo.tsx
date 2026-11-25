'use client';

import { ApolloClient, ApolloProvider } from '@apollo/client';
import { getApolloClient } from '@/lib/apollo-client';
import { useRef } from 'react';

interface Props {
  children: React.ReactNode;
}

/**
 * Wraps the app with ApolloProvider.
 * Uses a stable singleton client across re-renders.
 */
export function ApolloClientProvider({ children }: Props) {
  const clientRef = useRef<ApolloClient<unknown>>(getApolloClient());

  return (
    <ApolloProvider client={clientRef.current}>
      {children}
    </ApolloProvider>
  );
}
