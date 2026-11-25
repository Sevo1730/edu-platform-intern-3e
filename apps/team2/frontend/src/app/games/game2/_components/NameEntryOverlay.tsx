'use client';

import { NeonButton } from './NeonButton';
import { FONT_UI, nameEntryCardStyle } from './shooterStyles';

type NameEntryOverlayProps = {
  playerName: string;
  onPlayerNameChange: (v: string) => void;
  onStart: () => void;
};

export function NameEntryOverlay({
  playerName,
  onPlayerNameChange,
  onStart,
}: NameEntryOverlayProps) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        fontFamily: FONT_UI,
        background:
          'radial-gradient(ellipse 70% 50% at 50% -10%, rgba(0,180,160,0.12) 0%, transparent 50%), linear-gradient(180deg, #070a10 0%, #0c1018 100%)',
      }}
    >
      <div style={nameEntryCardStyle}>
        <p
          style={{
            margin: '0 0 6px',
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.2em',
            color: 'rgba(255,255,255,0.35)',
            textTransform: 'uppercase',
            textAlign: 'center',
          }}
        >
          Arcade shooter
        </p>
        <h1
          style={{
            margin: '0 0 8px',
            fontSize: 'clamp(26px, 6vw, 32px)',
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: '#f4f7fb',
            textAlign: 'center',
            lineHeight: 1.2,
          }}
        >
          City Defender
        </h1>
        <p
          style={{
            margin: '0 0 28px',
            fontSize: 14,
            lineHeight: 1.5,
            color: 'rgba(255,255,255,0.45)',
            textAlign: 'center',
          }}
        >
          Нэрээ оруулж тоглоомоо эхлүүлнэ үү
        </p>

        <label
          htmlFor="shooter-player-name"
          style={{
            display: 'block',
            marginBottom: 8,
            fontSize: 12,
            fontWeight: 600,
            color: 'rgba(255,255,255,0.5)',
          }}
        >
          Тоглогчийн нэр
        </label>
        <input
          id="shooter-player-name"
          value={playerName}
          onChange={e => onPlayerNameChange(e.target.value.toUpperCase())}
          onKeyDown={e => e.key === 'Enter' && onStart()}
          maxLength={12}
          placeholder="Жишээ: HERO"
          autoComplete="off"
          autoFocus
          style={{
            width: '100%',
            marginBottom: 16,
            padding: '14px 16px',
            fontSize: 16,
            fontFamily: FONT_UI,
            letterSpacing: '0.08em',
            color: '#e8ecf2',
            background: 'rgba(0,0,0,0.25)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12,
            outline: 'none',
            boxSizing: 'border-box',
            transition: 'border-color 0.2s, box-shadow 0.2s',
          }}
          onFocus={e => {
            e.target.style.borderColor = 'rgba(0,255,200,0.45)';
            e.target.style.boxShadow = '0 0 0 3px rgba(0,255,200,0.12)';
          }}
          onBlur={e => {
            e.target.style.borderColor = 'rgba(255,255,255,0.1)';
            e.target.style.boxShadow = 'none';
          }}
        />

        <NeonButton onClick={onStart} style={{ marginBottom: 24 }}>
          Эхлэх
        </NeonButton>

        <p
          style={{
            margin: '20px 0 0',
            fontSize: 11,
            lineHeight: 1.6,
            color: 'rgba(255,255,255,0.28)',
            textAlign: 'center',
          }}
        >
          Дарж буудна · R дахин цэнэглэх
        </p>
      </div>
    </div>
  );
}
