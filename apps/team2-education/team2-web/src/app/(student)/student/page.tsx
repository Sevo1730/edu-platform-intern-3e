'use client';

import { useQuery } from '@apollo/client';
import { TeacherCard } from '@/app/(student)/_components/TeacherCard';
import { useState, useMemo } from 'react';
import { TEACHERS_QUERY } from '@/lib/graphql/operations';

const SORT_OPTIONS = ['Эрэлттэй', 'Үнэлгээ'];
const PAGE_SIZE = 8;
const SUBJECTS = ['Бүгд', 'Математик', 'Физик', 'Хими', 'Биологи', 'Англи хэл', 'Монгол хэл', 'Түүх', 'Газарзүй', 'Програмчлал', 'Эдийн засаг', 'Урлаг', 'Бусад'];

export default function StudentBrowsePage() {
  const { data, loading } = useQuery(TEACHERS_QUERY);
  const teachers = data?.teachers ?? [];

  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('Бүгд');
  const [sort, setSort] = useState('Эрэлттэй');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return teachers.filter((t: any) => {
      const matchSearch = !q || t.name.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q);
      const matchSubject = subject === 'Бүгд' || t.subject === subject;
      return matchSearch && matchSubject;
    });
  }, [teachers, search, subject]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a: any, b: any) => {
      if (sort === 'Үнэлгээ') return (b.avgRating ?? 0) - (a.avgRating ?? 0);
      return b.subscriberCount - a.subscriberCount;
    });
  }, [filtered, sort]);

  const resetVisible = () => setVisibleCount(PAGE_SIZE);
  const visible = sorted.slice(0, visibleCount);
  const hasMore = visibleCount < sorted.length;
  const remaining = sorted.length - visibleCount;

  return (
    <div style={{ padding: 32, fontFamily: "'Nunito Sans', system-ui, sans-serif", color: 'var(--c-text)' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--c-text)', margin: '0 0 4px' }}>Багш хайх</h1>
      <p style={{ fontSize: 13, color: 'var(--c-text-dim)', margin: '0 0 20px' }}>Өөрт тохирох багшаа олж, хичээлээ эхлүүлээрэй.</p>

      {/* Search row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 12, background: 'var(--c-card)', border: '1px solid var(--c-border)', flex: 1 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--c-text-dim)', flexShrink: 0 }}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); resetVisible(); }}
            placeholder="Хичээл, ур чадвар, багшийн нэрээр хайх..."
            style={{ fontSize: 13, flex: 1, background: 'transparent', outline: 'none', border: 'none', color: 'var(--c-text)' }}
          />
          {search && (
            <button onClick={() => { setSearch(''); resetVisible(); }} style={{ fontSize: 12, color: 'var(--c-text-dim)', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
          )}
        </div>

        <select
          value={sort}
          onChange={e => { setSort(e.target.value); resetVisible(); }}
          style={{ padding: '10px 14px', borderRadius: 12, background: 'var(--c-card)', border: '1px solid var(--c-border)', color: 'var(--c-text)', fontSize: 13, fontWeight: 600, outline: 'none', cursor: 'pointer', minWidth: 130 }}
        >
          {SORT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      {/* Subject filter pills */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 28 }}>
        {SUBJECTS.map(s => (
          <button key={s}
            onClick={() => { setSubject(s); resetVisible(); }}
            style={{
              padding: '6px 14px', borderRadius: 99, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
              background: subject === s ? 'linear-gradient(135deg,#6366F1,#2D8CFF)' : 'var(--c-chip)',
              color: subject === s ? 'white' : 'var(--c-text-2)',
              border: subject === s ? 'none' : '1px solid var(--c-border)',
              boxShadow: subject === s ? '0 2px 8px rgba(99,102,241,0.3)' : 'none',
            }}>
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
          {[...Array(PAGE_SIZE)].map((_, i) => (
            <div key={i} style={{ background: 'var(--c-card)', borderRadius: 20, border: '1px solid var(--c-border)', height: 340 }} />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--c-text-dim)' }}>Тохирох багш олдсонгүй.</p>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 16, marginBottom: 32 }}>
            {visible.map((teacher: any) => (
              <TeacherCard key={teacher.id} teacher={teacher} />
            ))}
          </div>

          {hasMore && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
              <button
                onClick={() => setVisibleCount(v => v + PAGE_SIZE)}
                style={{ padding: '12px 32px', borderRadius: 12, fontSize: 13, fontWeight: 600, background: 'var(--c-chip)', border: '1px solid var(--c-border)', color: 'var(--c-text-2)', cursor: 'pointer' }}
              >
                Илүү харах ({remaining} багш)
              </button>
            </div>
          )}
        </>
      )}

      <style>{`select option { background: var(--c-card); color: var(--c-text); } input::placeholder { color: var(--c-placeholder) !important; }`}</style>
    </div>
  );
}
