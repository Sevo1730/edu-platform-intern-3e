'use client';

import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { FONT_UI } from './shooterStyles';

type NeonButtonProps = {
  children: ReactNode;
  onClick: () => void;
  style?: CSSProperties;
};

const base: CSSProperties = {
  width: '100%',
  background: 'transparent',
  border: '1px solid rgba(0,255,180,0.45)',
  color: '#00ffb4',
  fontFamily: FONT_UI,
  fontSize: 13,
  fontWeight: 800,
  letterSpacing: 4,
  padding: '16px 24px',
  cursor: 'pointer',
  borderRadius: 10,
  transition: 'background 0.15s, border-color 0.15s',
};

export function NeonButton({ children, onClick, style }: NeonButtonProps) {
  const onEnter = (e: MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.background = 'rgba(0,255,180,0.12)';
    e.currentTarget.style.borderColor = 'rgba(0,255,180,0.85)';
  };
  const onLeave = (e: MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.background = 'transparent';
    e.currentTarget.style.borderColor = 'rgba(0,255,180,0.45)';
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{ ...base, ...style }}
    >
      {children}
    </button>
  );
}
