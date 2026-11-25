'use client';

import { OptionButton } from './OptionButton';

type Props = {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
};

export function SettingGroup({ label, options, value, onChange }: Props) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div
        style={{
          fontSize: 11,
          letterSpacing: 3,
          color: '#666',
          marginBottom: 8,
          fontFamily: "'Courier New', monospace",
        }}
      >
        {label}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {options.map((o) => (
          <OptionButton
            key={o}
            label={o}
            active={value === o}
            onClick={() => onChange(o)}
          />
        ))}
      </div>
    </div>
  );
}
