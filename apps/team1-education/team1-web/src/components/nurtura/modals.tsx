/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
// modals.jsx — simplified reward (small drip)

import { GrowthIcon } from "./tree";

export function RewardScreen({ onContinue, earned }) {
  // earned is { water: 1 } or similar — small drip, never reveals progression
  const items = Object.entries(earned || { water: 1 });

  return (
    <div className="morph-in" style={{
      position: 'fixed', inset: 0, zIndex: 90,
      background: 'var(--paper)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden', padding: 32,
    }}>
      <div className="wash" style={{ top: '20%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 400, background: 'radial-gradient(circle, var(--sage), transparent 70%)', opacity: .35 }}/>

      <div className="eyebrow" style={{ marginBottom: 14, zIndex: 1 }}>a small gift</div>
      <h1 className="display" style={{ fontSize: 48, fontWeight: 400, margin: 0, lineHeight: 1, zIndex: 1, textAlign: 'center' }}>
        For your <em className="display-italic">garden.</em>
      </h1>

      <div style={{ display: 'flex', gap: 16, marginTop: 40, marginBottom: 40, zIndex: 1 }}>
        {items.map(([k, n], i) => (
          <div key={k} style={{
            padding: '20px 24px',
            borderRadius: 18, background: 'var(--cream)', border: '1px solid var(--line-soft)',
            display: 'flex', alignItems: 'center', gap: 14,
            animation: `morph-in .6s ${i * 0.12}s both`,
          }}>
            <div style={{
              width: 52, height: 52, borderRadius: 14,
              background: 'var(--paper)', border: '1px solid var(--line-soft)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: 'leaf-flutter 4s ease-in-out infinite',
            }}>
              <GrowthIcon kind={k} size={32} />
            </div>
            <div>
              <div className="display" style={{ fontSize: 22, fontWeight: 500, lineHeight: 1 }}>+{n}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>{k}</div>
            </div>
          </div>
        ))}
      </div>

      <button onClick={onContinue} className="btn-leaf" style={{ zIndex: 1 }}>
        Take it to the garden →
      </button>
    </div>
  );
}
