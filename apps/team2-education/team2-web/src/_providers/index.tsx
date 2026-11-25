'use client';

import { ReactNode } from 'react';
import { ApolloClientProvider } from './apollo';
import { ThemeProvider } from '@/lib/theme';

interface Props {
  children: ReactNode;
}

export function Providers({ children }: Props) {
  return (
    <ThemeProvider>
      <ApolloClientProvider>
        {children}
      </ApolloClientProvider>
    </ThemeProvider>
  );
}
