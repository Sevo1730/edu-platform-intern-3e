'use client';

type Question = { question: string; options: string[]; correct: string };

type Props = {
  q: Question;
  index: number;
  total: number;
  selected: string | null;
  revealed: boolean;
  timeLeft: number | null;
  maxTime: number;
  onSelect: (opt: string) => void;
  onNext: () => void;
};

export function QuizCard({
  q,
  index,
  total,
  selected,
  revealed,
  timeLeft,
  maxTime,
  onSelect,
  onNext,
}: Props) {
  const timerPct = timeLeft !== null ? (timeLeft / maxTime) * 100 : 100;
  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 24px',
        maxWidth: 860,
        margin: '0 auto',
        width: '100%',
      }}
    >
      {/* progress + timer row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          width: '100%',
          marginBottom: 28,
        }}
      >
        <div
          style={{
            flex: 1,
            height: 4,
            background: 'rgba(255,255,255,0.08)',
            borderRadius: 4,
          }}
        >
          <div
            style={{
              height: '100%',
              borderRadius: 4,
              background: 'linear-gradient(90deg,#00e5cc,#ff6eb4)',
              width: `${(index / total) * 100}%`,
              transition: 'width 0.3s',
            }}
          />
        </div>
        {timeLeft !== null && (
          <div
            style={{
              position: 'relative',
              width: 52,
              height: 52,
              flexShrink: 0,
            }}
          >
            <svg
              width={52}
              height={52}
              style={{ position: 'absolute', top: 0, left: 0 }}
            >
              <circle
                cx={26}
                cy={26}
                r={22}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={4}
              />
              <circle
                cx={26}
                cy={26}
                r={22}
                fill="none"
                stroke={timerPct > 40 ? '#ff6eb4' : '#ff4444'}
                strokeWidth={4}
                strokeDasharray={`${2 * Math.PI * 22}`}
                strokeDashoffset={`${2 * Math.PI * 22 * (1 - timerPct / 100)}`}
                strokeLinecap="round"
                transform="rotate(-90 26 26)"
              />
            </svg>
            <span
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 15,
                fontWeight: 700,
                color: '#fff',
                fontFamily: "'Courier New', monospace",
              }}
            >
              {timeLeft}
            </span>
          </div>
        )}
      </div>

      {/* question label */}
      <div
        style={{
          color: '#00e5cc',
          fontSize: 11,
          letterSpacing: 3,
          marginBottom: 16,
          fontFamily: "'Courier New', monospace",
        }}
      >
        • QUESTION {index + 1}
      </div>

      {/* question text */}
      <h2
        style={{
          fontSize: 26,
          fontWeight: 700,
          textAlign: 'center',
          marginBottom: 36,
          lineHeight: 1.45,
          fontFamily: 'Georgia, serif',
          color: '#fff',
          maxWidth: 680,
        }}
      >
        {q.question}
      </h2>

      {/* options */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 14,
          width: '100%',
          maxWidth: 700,
        }}
      >
        {q.options.map((opt, i) => {
          let bg = 'rgba(255,255,255,0.05)';
          let border = '1px solid rgba(255,255,255,0.1)';
          let color = '#fff';
          if (revealed) {
            if (opt === q.correct) {
              bg = 'rgba(0,229,204,0.15)';
              border = '1px solid #00e5cc';
              color = '#00e5cc';
            } else if (opt === selected) {
              bg = 'rgba(255,107,107,0.15)';
              border = '1px solid #ff6b6b';
              color = '#ff6b6b';
            }
          }
          return (
            <button
              key={opt}
              onClick={() => onSelect(opt)}
              disabled={revealed}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '18px 20px',
                borderRadius: 12,
                cursor: revealed ? 'default' : 'pointer',
                background: bg,
                border,
                color,
                textAlign: 'left',
                fontFamily: "'Courier New', monospace",
                fontSize: 15,
                transition: 'all 0.15s',
              }}
            >
              <span
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: 6,
                  width: 30,
                  height: 30,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                {letters[i]}
              </span>
              {opt}
            </button>
          );
        })}
      </div>

      {revealed && (
        <button
          onClick={onNext}
          style={{
            marginTop: 28,
            background: 'linear-gradient(90deg,#00e5cc,#0099cc)',
            border: 'none',
            borderRadius: 10,
            color: '#fff',
            padding: '13px 40px',
            fontSize: 15,
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: "'Courier New', monospace",
          }}
        >
          {index + 1 < total ? 'Next →' : 'Finish'}
        </button>
      )}
    </div>
  );
}