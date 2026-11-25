'use client';

import { useQuery } from '@apollo/client';
import { getStoredUser } from '@/lib/auth';
import { SUBSCRIBERS_QUERY } from '@/lib/graphql/operations';

type Subscriber = { id: string; name: string; progress: number; enrolledAt: string };

export default function SubscribersPage() {
  const user = getStoredUser();
  const teacherId = user?.id ?? '';

  const { data, loading } = useQuery(SUBSCRIBERS_QUERY, {
    variables: { teacherId },
    skip: !teacherId,
  });

  const subscribers = [...((data?.subscribers ?? []) as Subscriber[])].sort(
    (a, b) => b.progress - a.progress || a.name.localeCompare(b.name)
  );

  return (
    <div style={{ padding: '32px', fontFamily: "'Nunito Sans', system-ui, sans-serif", color: 'var(--c-text)' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--c-text)', margin: '0 0 4px' }}>Захиалагчид</h1>
      <p style={{ color: 'var(--c-text-dim)', fontSize: 14, margin: '0 0 28px' }}>
        {loading ? '...' : `${subscribers.length} оюутан`}
      </p>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} style={{ height: 64, borderRadius: 14, background: 'var(--c-card)', border: '1px solid var(--c-divider)' }} />
          ))}
        </div>
      ) : subscribers.length === 0 ? (
        <div style={{ background: 'var(--c-card)', borderRadius: 16, border: '1px solid var(--c-border)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>🎓</div>
          <p style={{ fontWeight: 700, color: 'var(--c-text)', margin: '0 0 6px', fontSize: 15 }}>Захиалагч байхгүй</p>
          <p style={{ fontSize: 13, color: 'var(--c-text-dim)', margin: 0 }}>Профайлаа хуваалцаарай</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {subscribers.map(s => (
            <div key={s.id} style={{
              background: 'var(--c-card)',
              borderRadius: 14,
              border: '1px solid var(--c-border)',
              padding: '14px 18px',
              display: 'flex', alignItems: 'center', gap: 14,
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, color: 'white', fontSize: 14,
              }}>
                {s.name[0]?.toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: 13, color: 'var(--c-text)', margin: '0 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {s.name}
                </p>
                <div style={{ height: 5, borderRadius: 3, background: 'var(--c-progress-track)', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 3,
                    width: `${s.progress}%`,
                    background: s.progress >= 50 ? '#34d399' : '#f87171',
                    transition: 'width 0.3s',
                  }} />
                </div>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: s.progress >= 50 ? '#34d399' : '#f87171', flexShrink: 0 }}>
                {s.progress}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
