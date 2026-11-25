'use client';

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChange, placeholder = 'Нэр, хичээл хайх…' }: Props) {
  return (
    <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white"
      style={{ border: '1px solid var(--border)', minWidth: 220 }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
        stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="text-sm flex-1 bg-transparent outline-none"
        style={{ color: 'var(--navy)' }}
      />
      {value && (
        <button onClick={() => onChange('')}
          className="text-xs" style={{ color: 'var(--muted)' }}>✕</button>
      )}
    </div>
  );
}
