'use client';

import {
  ClerkFailed,
  ClerkLoaded,
  ClerkLoading,
} from '@clerk/nextjs';
import type { ReactNode } from 'react';

interface ClerkWidgetStateProps {
  title: string;
  children: ReactNode;
}

export default function ClerkWidgetState({
  title,
  children,
}: ClerkWidgetStateProps) {
  return (
    <>
      <ClerkLoading>
        <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
              Secure auth
            </p>
            <h3 className="text-2xl font-semibold text-white">{title}</h3>
          </div>

          <div className="space-y-3">
            <div className="h-12 animate-pulse rounded-2xl bg-white/10" />
            <div className="h-12 animate-pulse rounded-2xl bg-white/10" />
            <div className="h-12 animate-pulse rounded-2xl bg-white/10" />
          </div>

          <p className="text-sm leading-6 text-slate-300">
            Loading the Clerk form...
          </p>
        </div>
      </ClerkLoading>

      <ClerkFailed>
        <div className="space-y-4 rounded-3xl border border-rose-400/25 bg-rose-500/10 p-6 text-rose-100">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-rose-200/80">
              Auth unavailable
            </p>
            <h3 className="text-2xl font-semibold text-white">
              Clerk could not load
            </h3>
          </div>

          <p className="text-sm leading-6 text-rose-100/90">
            Refresh the page once. If it still stays blank, restart the dev
            server so the latest auth page is served.
          </p>
        </div>
      </ClerkFailed>

      <ClerkLoaded>{children}</ClerkLoaded>
    </>
  );
}
