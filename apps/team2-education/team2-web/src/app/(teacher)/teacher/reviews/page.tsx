'use client';

import { useQuery } from '@apollo/client';
import { getStoredUser } from '@/lib/auth';
import { REVIEWS_QUERY } from '@/lib/graphql/operations';

export default function ReviewsPage() {
  const user = getStoredUser();
  const teacherId = user?.id ?? '';

  const { data, loading } = useQuery(REVIEWS_QUERY, {
    variables: { teacherId },
    skip: !teacherId,
  });

  const reviews = data?.reviews ?? [];

  return (
    <div style={{ padding: '32px', fontFamily: "'Nunito Sans', system-ui, sans-serif", color: 'var(--c-text)' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--c-text)', margin: '0 0 4px' }}>Үнэлгээнүүд</h1>
      <p style={{ color: 'var(--c-text-dim)', fontSize: 14, margin: '0 0 28px' }}>
        {loading ? '...' : `${reviews.length} үнэлгээ`}
      </p>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 680 }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} style={{ height: 100, borderRadius: 14, background: 'var(--c-card)', border: '1px solid var(--c-divider)' }} />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div style={{ background: 'var(--c-card)', borderRadius: 16, border: '1px solid var(--c-border)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 0', maxWidth: 680 }}>
          <div style={{ fontSize: 40, color: 'var(--c-text-dim)', marginBottom: 14 }}>☆</div>
          <p style={{ fontWeight: 700, color: 'var(--c-text)', margin: 0, fontSize: 15 }}>Үнэлгээ байхгүй</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 680 }}>
          {reviews.map((r: any) => (
            <div key={r.id} style={{ background: 'var(--c-card)', borderRadius: 14, border: '1px solid var(--c-border)', padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: 13, flexShrink: 0 }}>
                    {r.studentName?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-text)', margin: 0 }}>{r.studentName}</p>
                    <p style={{ fontSize: 11, color: 'var(--c-text-dim)', margin: '2px 0 0' }}>
                      {new Date(r.createdAt).toLocaleDateString('mn-MN')}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 3, flexShrink: 0 }}>
                  {[1,2,3,4,5].map(s => (
                    <span key={s} style={{ fontSize: 14, color: s <= r.rating ? '#fbbf24' : 'var(--c-text-dim)' }}>★</span>
                  ))}
                </div>
              </div>
              <p style={{ fontSize: 13, color: 'var(--c-text-2)', margin: 0, lineHeight: 1.6 }}>{r.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
