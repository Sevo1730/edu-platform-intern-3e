'use client';

import { useQuery } from '@apollo/client';
import { getStoredUser } from '@/lib/auth';
import { TEACHER_STATS_QUERY, SUBSCRIBERS_QUERY, REVIEWS_QUERY, LESSON_WATCH_STATS_QUERY } from '@/lib/graphql/operations';

const POLL_INTERVAL = 15000;

type Subscriber = { id: string; name: string; progress: number; enrolledAt: string };
type Review     = { id: string; studentName?: string | null; rating: number; text: string };
type WatchStat  = { lessonId: string; title: string; label: string; avgWatchSeconds: number; totalWatchSeconds: number; viewCount: number; uniqueStudentCount: number };

function fmtSeconds(s: number): string {
  if (s < 60) return `${s}с`;
  const m = Math.floor(s / 60), r = s % 60;
  return r > 0 ? `${m}м ${r}с` : `${m}м`;
}

const card: React.CSSProperties = {
  background: 'var(--c-card)',
  borderRadius: 16,
  border: '1px solid var(--c-border)',
};

export default function AnalyticsPage() {
  const user = getStoredUser();
  const teacherId = user?.id ?? '';

  const { data: statsData, loading: statsLoading } = useQuery(TEACHER_STATS_QUERY, { variables: { teacherId }, skip: !teacherId, pollInterval: POLL_INTERVAL });
  const { data: subscribersData } = useQuery(SUBSCRIBERS_QUERY, { variables: { teacherId }, skip: !teacherId, pollInterval: POLL_INTERVAL });
  const { data: reviewsData } = useQuery(REVIEWS_QUERY, { variables: { teacherId }, skip: !teacherId, pollInterval: POLL_INTERVAL });
  const { data: watchStatsData, loading: watchStatsLoading } = useQuery(LESSON_WATCH_STATS_QUERY, { variables: { teacherId }, skip: !teacherId, pollInterval: POLL_INTERVAL });

  const stats = statsData?.teacherStats ?? { totalSubscribers: 0, totalLessons: 0, totalReviews: 0, avgRating: 0, profileViews: 0, avgQuizScore: 0 };
  const subscribers = [...((subscribersData?.subscribers ?? []) as Subscriber[])].sort((a, b) => b.progress - a.progress || a.name.localeCompare(b.name));
  const reviews   = (reviewsData?.reviews ?? []) as Review[];
  const watchStats = (watchStatsData?.lessonWatchStats ?? []) as WatchStat[];

  const STAT_CARDS = [
    { icon: '👥', value: String(stats.totalSubscribers), label: 'Нийт захиалагч', color: '#a855f7' },
    { icon: '📖', value: String(stats.totalLessons),     label: 'Нийт хичээл',    color: '#a855f7' },
    { icon: '👁',  value: String(stats.profileViews),    label: 'Профайл үзэлт',  color: '#38bdf8' },
    { icon: '⭐', value: String(stats.avgRating),         label: 'Дундаж үнэлгээ', color: '#fbbf24' },
    { icon: '📝', value: `${stats.avgQuizScore}%`,        label: 'Quiz дундаж',    color: '#34d399' },
  ];

  return (
    <div style={{ padding: '32px', fontFamily: "'Nunito Sans', system-ui, sans-serif", color: 'var(--c-text)' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--c-text)', margin: '0 0 4px' }}>Шинжилгээ</h1>
      <p style={{ color: 'var(--c-text-dim)', fontSize: 14, margin: '0 0 28px' }}>Оюутнуудын явцыг хянах</p>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12, marginBottom: 24 }}>
        {STAT_CARDS.map(({ icon, value, label, color }) => (
          <div key={label} style={{ ...card, padding: '18px 16px' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, marginBottom: 10, background: `${color}20`, color }}>
              {icon}
            </div>
            <p style={{ fontSize: 22, fontWeight: 800, color: 'var(--c-text)', margin: '0 0 4px' }}>
              {statsLoading ? '—' : value}
            </p>
            <p style={{ fontSize: 11, color: 'var(--c-text-dim)', margin: 0 }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>

        {/* Subscriber progress */}
        <div style={{ ...card, display: 'flex', flexDirection: 'column', height: 340 }}>
          <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid var(--c-divider)', flexShrink: 0 }}>
            <h2 style={{ fontWeight: 700, fontSize: 14, color: 'var(--c-text)', margin: 0 }}>Оюутны явц</h2>
            <p style={{ fontSize: 12, color: 'var(--c-text-dim)', margin: '3px 0 0' }}>{subscribers.length} оюутан, өндөрөөс нам руу</p>
          </div>
          {subscribers.length === 0 ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <p style={{ fontSize: 13, color: 'var(--c-text-dim)' }}>Захиалагч байхгүй.</p>
            </div>
          ) : (
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {subscribers.map(s => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0, background: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: 12 }}>
                    {s.name[0]?.toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--c-text)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</p>
                      <p style={{ fontSize: 12, fontWeight: 700, color: s.progress >= 50 ? '#34d399' : '#f87171', margin: '0 0 0 8px', flexShrink: 0 }}>{s.progress}%</p>
                    </div>
                    <div style={{ height: 5, borderRadius: 3, background: 'var(--c-progress-track)' }}>
                      <div style={{ height: '100%', borderRadius: 3, width: `${s.progress}%`, background: s.progress >= 50 ? '#34d399' : '#f87171', transition: 'width 0.3s' }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Latest reviews */}
        <div style={{ ...card, display: 'flex', flexDirection: 'column', height: 340 }}>
          <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid var(--c-divider)', flexShrink: 0 }}>
            <h2 style={{ fontWeight: 700, fontSize: 14, color: 'var(--c-text)', margin: 0 }}>Сүүлийн үнэлгээ</h2>
            <p style={{ fontSize: 12, color: 'var(--c-text-dim)', margin: '3px 0 0' }}>{reviews.length} үнэлгээ</p>
          </div>
          {reviews.length === 0 ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <p style={{ fontSize: 13, color: 'var(--c-text-dim)' }}>Үнэлгээ байхгүй.</p>
            </div>
          ) : (
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {reviews.map(r => (
                <div key={r.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0, background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: 12 }}>
                    {r.studentName?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 3 }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--c-text)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.studentName}</p>
                      <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                        {[1,2,3,4,5].map(s => <span key={s} style={{ fontSize: 11, color: s <= r.rating ? '#fbbf24' : 'var(--c-text-dim)' }}>★</span>)}
                      </div>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--c-text-muted)', margin: 0, lineHeight: 1.5 }}>{r.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Watch stats */}
      <div style={{ ...card, display: 'flex', flexDirection: 'column', height: 420 }}>
        <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid var(--c-divider)', flexShrink: 0 }}>
          <h2 style={{ fontWeight: 700, fontSize: 14, color: 'var(--c-text)', margin: 0 }}>Хичээлийн үзэлтийн статистик</h2>
          <p style={{ fontSize: 12, color: 'var(--c-text-dim)', margin: '3px 0 0' }}>Хичээл тус бүрийн үзэлт, оюутан, дундаж болон нийт хугацаа</p>
        </div>
        {watchStatsLoading ? (
          <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[...Array(3)].map((_, i) => (
              <div key={i} style={{ height: 82, borderRadius: 12, background: 'var(--c-subtle)', border: '1px solid var(--c-divider)' }} />
            ))}
          </div>
        ) : watchStats.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ fontSize: 13, color: 'var(--c-text-dim)' }}>Үзэлтийн мэдээлэл байхгүй.</p>
          </div>
        ) : (
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {watchStats.map(ws => (
              <div key={ws.lessonId} style={{ padding: '14px 16px', borderRadius: 12, background: 'var(--c-subtle)', border: '1px solid var(--c-divider)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, background: 'rgba(14,165,233,0.15)', color: '#38bdf8' }}>▶</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--c-text)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ws.title}</p>
                        <p style={{ fontSize: 11, color: 'var(--c-text-dim)', margin: '3px 0 0' }}>Сэдэв: <span style={{ color: 'var(--c-text-muted)' }}>{ws.label}</span></p>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <p style={{ fontSize: 13, fontWeight: 700, color: '#38bdf8', margin: 0 }}>{fmtSeconds(ws.avgWatchSeconds)}</p>
                        <p style={{ fontSize: 11, color: 'var(--c-text-dim)', margin: '3px 0 0' }}>дундаж үзэлт</p>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
                      {[
                        { label: 'Үзэлт',       value: ws.viewCount },
                        { label: 'Оюутан',      value: ws.uniqueStudentCount },
                        { label: 'Нийт хугацаа', value: fmtSeconds(ws.totalWatchSeconds) },
                        { label: 'Төлөв',       value: ws.viewCount > 0 ? 'Идэвхтэй' : 'Үзэлтгүй', highlight: ws.viewCount > 0 },
                      ].map(stat => (
                        <div key={stat.label} style={{ borderRadius: 8, padding: '8px 10px', background: 'var(--c-input)' }}>
                          <p style={{ fontSize: 11, color: 'var(--c-text-dim)', margin: '0 0 3px' }}>{stat.label}</p>
                          <p style={{ fontSize: 13, fontWeight: 700, color: 'highlight' in stat ? (stat.highlight ? '#34d399' : '#f59e0b') : 'var(--c-text)', margin: 0 }}>{stat.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:var(--c-scrollbar);border-radius:3px}`}</style>
    </div>
  );
}
