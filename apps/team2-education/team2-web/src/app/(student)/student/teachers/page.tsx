'use client';

import { useState } from 'react';
import { useQuery } from '@apollo/client';
import { TeacherCard } from '@/app/(student)/_components/TeacherCard';
import { TEACHERS_QUERY } from '@/lib/graphql/operations';

const PAGE_SIZE = 8;

export default function TeachersPage() {
  const { data, loading, error } = useQuery(TEACHERS_QUERY);
  const teachers = data?.teachers ?? [];
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const visibleTeachers = teachers.slice(0, visibleCount);
  const hasMore = visibleCount < teachers.length;
  const remaining = teachers.length - visibleCount;

  return (
    <div style={{ padding: 32, fontFamily: "'Nunito Sans', system-ui, sans-serif", color: 'var(--c-text)' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--c-text)', margin: '0 0 4px' }}>Багш нар</h1>
      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', margin: '0 0 28px' }}>
        {loading ? '...' : `${teachers.length} багш бүртгэлтэй байна`}
      </p>

      {error && (
        <p style={{ fontSize: 13, color: '#ef4444', marginBottom: 16 }}>Алдаа гарлаа: {error.message}</p>
      )}

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 16 }}>
          {[...Array(PAGE_SIZE)].map((_, i) => (
            <div key={i} style={{ background: 'var(--c-card)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.06)', height: 160 }} />
          ))}
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 16 }}>
            {visibleTeachers.map((teacher: any) => (
              <TeacherCard key={teacher.id} teacher={teacher} />
            ))}
          </div>

          {hasMore && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
              <button
                onClick={() => setVisibleCount(v => v + PAGE_SIZE)}
                style={{ padding: '12px 32px', borderRadius: 12, fontSize: 13, fontWeight: 600, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}
              >
                Илүү харах ({remaining} багш)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
