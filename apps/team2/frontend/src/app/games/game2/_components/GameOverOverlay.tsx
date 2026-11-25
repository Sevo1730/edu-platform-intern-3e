'use client';

import { NeonButton } from './NeonButton';
import { FONT_UI, panelStyle } from './shooterStyles';

type GameOverOverlayProps = {
  finalScore: number;
  finalWave: number;
  onReplay: () => void;
};

export function GameOverOverlay({
  finalScore,
  finalWave,
  onReplay,
}: GameOverOverlayProps) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(ellipse 70% 50% at 50% 40%, rgba(120,20,40,0.25) 0%, transparent 50%), rgba(2,3,10,0.94)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_UI,
        padding: 16,
      }}
    >
      <div style={panelStyle}>
        <div
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: '#ff5a5a',
            textShadow: '0 0 28px rgba(255,80,80,0.6)',
            letterSpacing: 6,
            textAlign: 'center',
            marginBottom: 8,
          }}
        >
          GAME OVER
        </div>
        <div
          style={{
            fontSize: 13,
            color: 'rgba(255,255,255,0.4)',
            letterSpacing: 2,
            marginBottom: 20,
            textAlign: 'center',
          }}
        >
          WAVE {finalWave} хүртэл тэсвэрлэлээ
        </div>
        <div
          style={{
            fontSize: 38,
            fontWeight: 800,
            color: '#00ffb4',
            textShadow: '0 0 24px rgba(0,255,180,0.45)',
            margin: '0 0 4px',
            textAlign: 'center',
          }}
        >
          {finalScore}
        </div>
        <div
          style={{
            fontSize: 11,
            color: 'rgba(0,255,180,0.4)',
            letterSpacing: 3,
            marginBottom: 22,
            textAlign: 'center',
          }}
        >
          ОНОО
        </div>
        <NeonButton onClick={onReplay}>ДАХИН ТОГЛОХ</NeonButton>
      </div>
    </div>
  );
}
