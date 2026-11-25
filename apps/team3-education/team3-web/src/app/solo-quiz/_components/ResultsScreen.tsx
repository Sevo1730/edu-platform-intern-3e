'use client';

type Props = {
  score: number;
  total: number;
  onRetry: () => void;
  bonusXp?: number;
};

export function ResultScreen({ score, total, onRetry, bonusXp = 0 }: Props) {
  const xp = Math.round(5 + (score / total) * 10);
  const pct = Math.round((score / total) * 100);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)',
        fontFamily: "'Courier New', monospace",
      }}
    >
      <div
        style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 20,
          padding: '48px 56px',
          textAlign: 'center',
          maxWidth: 440,
          width: '100%',
        }}
      >
        <div
          style={{
            background: 'rgba(255,110,180,0.15)',
            border: '1px solid #ff6eb4',
            borderRadius: 20,
            color: '#ff6eb4',
            padding: '4px 14px',
            fontSize: 12,
            letterSpacing: 2,
            display: 'inline-block',
            marginBottom: 20,
          }}
        >
          ⚙ SOLO PLAY
        </div>

        <h2
          style={{
            fontSize: 30,
            color: '#fff',
            fontFamily: 'Georgia, serif',
            margin: '0 0 24px',
          }}
        >
          {pct >= 80
            ? '🏆 Excellent!'
            : pct >= 50
              ? '✨ Good Job!'
              : '💪 Keep Going!'}
        </h2>

        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: '#00e5cc',
            lineHeight: 1,
          }}
        >
          {score}
          <span style={{ fontSize: 36, color: '#555' }}>/{total}</span>
        </div>
        <div
          style={{
            color: '#ff6eb4',
            fontSize: 20,
            fontWeight: 700,
            margin: '12px 0 28px',
          }}
        >
          +{xp} XP earned
        </div>

        {bonusXp > 0 && (
          <div
            style={{
              margin: '0 0 24px',
              borderRadius: 14,
              border: '1px solid rgba(245,197,24,0.45)',
              background: 'rgba(245,197,24,0.12)',
              color: '#ffe38a',
              padding: '12px 16px',
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            🎁 Solo reward unlocked: +{bonusXp} XP
          </div>
        )}

        <button
          onClick={onRetry}
          style={{
            background: 'linear-gradient(90deg,#ff6eb4,#ff9f43)',
            border: 'none',
            borderRadius: 10,
            color: '#fff',
            padding: '14px 36px',
            fontSize: 15,
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: "'Courier New', monospace",
          }}
        >
          Play Again
        </button>
      </div>
    </div>
  );
}
