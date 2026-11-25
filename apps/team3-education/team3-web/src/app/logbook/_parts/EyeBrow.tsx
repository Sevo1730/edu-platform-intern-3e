// Eyebrow — tiny all-caps label used above section titles ("◆ OPERATOR").
import type { ReactNode } from 'react';
import { Press_Start_2P } from 'next/font/google';

export const pixel = Press_Start_2P({
  subsets: ['latin'],
  weight: '400',
});
type Props = { children: ReactNode; className?: string };

function Eyebrow({ children, className = '' }: Props) {
  return (
    <div
      className={`
        ${pixel.className}
        text-[10px]
        tracking-[0.3em]
        uppercase
        text-cyan-300
        drop-shadow-[0_0_6px_rgba(120,255,255,0.8)]
        mb-2
        ${className}
      `}
    >
      ◆ {children}
    </div>
  );
}

export default Eyebrow;