'use client';

import type { ReactNode } from 'react';
import type { GameScreen } from '../_lib/types';

type ShooterGameShellProps = {
  screen: GameScreen;
  children: ReactNode;
};

export function ShooterGameShell({ screen, children }: ShooterGameShellProps) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#030508',
        cursor: screen === 'playing' ? 'none' : 'auto',
      }}
    >
      {children}
    </div>
  );
}
