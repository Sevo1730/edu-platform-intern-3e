'use client';

import type { Avatar } from '../../../types';
import { NeonButton } from './NeonButton';
import { FONT_UI, nameEntryCardStyle } from './shooterStyles';

type StartGameOverlayProps = {
  playerName: string;
  playerAvatar: Avatar;
  onStart: () => void;
};

export function StartGameOverlay({
  playerName,
  playerAvatar,
  onStart,
}: StartGameOverlayProps) {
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

        {/* Player Info Section */}
        <div
          style={{
            margin: '24px 0',
            padding: '16px',
            backgroundColor: 'rgba(0,180,160,0.08)',
            border: '1px solid rgba(0,255,200,0.2)',
            borderRadius: 12,
            textAlign: 'center',
          }}
        >
          <p
            style={{
              margin: '0 0 12px',
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: '0.15em',
              color: 'rgba(255,255,255,0.45)',
              textTransform: 'uppercase',
            }}
          >
            Тоглогч
          </p>
          <p
            style={{
              margin: '0 0 8px',
              fontSize: 20,
              fontWeight: 700,
              color: '#00ffc8',
              letterSpacing: '0.05em',
            }}
          >
            {playerName}
          </p>
          <p
            style={{
              margin: '0',
              fontSize: 12,
              color: 'rgba(255,255,255,0.5)',
            }}
          >
            {playerAvatar.emoji} {playerAvatar.name}
          </p>
        </div>

        <p
          style={{
            margin: '0 0 28px',
            fontSize: 14,
            lineHeight: 1.5,
            color: 'rgba(255,255,255,0.45)',
            textAlign: 'center',
          }}
        >
          Эхлүүлэхээр бэлэн үү?
        </p>

        <NeonButton onClick={onStart} style={{ marginBottom: 0 }}>
          Эхлэх
        </NeonButton>
      </div>
    </div>
  );
}
