'use client';

type Props = {
  label: string;
  active: boolean;
  onClick: () => void;
};

export function OptionButton({ label, active, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? 'rgba(0,229,204,0.15)' : 'rgba(255,255,255,0.06)',
        border: active
          ? '1px solid #00e5cc'
          : '1px solid rgba(255,255,255,0.12)',
        borderRadius: 8,
        color: active ? '#00e5cc' : '#ccc',
        padding: '8px 18px',
        cursor: 'pointer',
        fontSize: 14,
        fontFamily: "'Courier New', monospace",
        letterSpacing: 0.5,
        transition: 'all 0.15s',
      }}
    >
      {label}
    </button>
  );
}