import type { CSSProperties } from 'react';

export const FONT_UI =
  "'JetBrains Mono', 'SF Mono', 'Consolas', 'Courier New', monospace";

/** Game over / shared panels */
export const panelStyle: CSSProperties = {
  background:
    'linear-gradient(145deg, rgba(12,18,32,0.97) 0%, rgba(6,10,22,0.98) 100%)',
  border: '1px solid rgba(0,255,180,0.25)',
  borderRadius: 16,
  boxShadow:
    '0 0 0 1px rgba(0,255,180,0.08), 0 24px 80px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.06)',
  padding: '40px 36px 32px',
  maxWidth: 420,
  width: 'min(92vw, 420px)',
};

/** Нэр оруулах — энгийн, орчин үеийн картууд */
export const nameEntryCardStyle: CSSProperties = {
  width: 'min(100%, 400px)',
  padding: '36px 32px 28px',
  borderRadius: 20,
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.08)',
  boxShadow:
    '0 1px 0 rgba(255,255,255,0.06) inset, 0 24px 64px rgba(0,0,0,0.45)',
  backdropFilter: 'blur(12px)',
};
