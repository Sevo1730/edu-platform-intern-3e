'use client';

import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useMemo, useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { getStoredUser } from '@/lib/auth';
import { getInitials } from '@/lib/utils';
import { STUDENT_DASHBOARD_QUERY } from '@/lib/graphql/operations';

const TYPE_ICON: Record<string, string> = {
  video: '▶',
  pdf: '📄',
  word: '📝',
};
const TYPE_LABEL: Record<string, string> = {
  video: 'Видео',
  pdf: 'PDF',
  word: 'Word',
};

function TeacherCard({
  teacher,
  progress,
  avgQuizScore,
}: {
  teacher: any;
  progress: number;
  avgQuizScore: number;
}) {
  const labels = [
    ...new Set(
      (teacher.lessons ?? []).map((l: any) => l.label).filter(Boolean),
    ),
  ] as string[];

  return (
    <div style={{ background: 'var(--c-card)', borderRadius: 20, overflow: 'hidden', border: '1px solid var(--c-border)', display: 'flex', flexDirection: 'column' }}>
      {/* Banner */}
      <div style={{ height: 110, background: `linear-gradient(135deg, ${teacher.color ?? '#6366F1'}ee 0%, ${teacher.color ?? '#6366F1'}88 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        {teacher.profileImage ? (
          <img src={teacher.profileImage} alt={teacher.name} style={{ width: 68, height: 68, borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(255,255,255,0.55)' }} />
        ) : (
          <div style={{ width: 68, height: 68, borderRadius: '50%', background: 'rgba(255,255,255,0.22)', border: '3px solid rgba(255,255,255,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: 22 }}>
            {getInitials(teacher.name)}
          </div>
        )}
        <span style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(52,211,153,0.2)', color: '#34d399', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>✓ Захиалсан</span>
      </div>

      {/* Content */}
      <div style={{ padding: '14px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <p style={{ fontWeight: 700, fontSize: 15, color: 'var(--c-text)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{teacher.name}</p>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="10" cy="10" r="10" fill="#3B82F6" />
            <path d="M6 10.5l2.5 2.5 5.5-5.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p style={{ fontSize: 13, fontWeight: 600, color: teacher.color ?? '#6366F1', margin: 0 }}>{teacher.subject}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ color: '#FBBF24', fontSize: 13 }}>★</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--c-text)' }}>{teacher.avgRating != null ? Number(teacher.avgRating).toFixed(1) : '0.0'}</span>
          <span style={{ fontSize: 13, color: 'var(--c-text-dim)' }}>({teacher.subscriberCount ?? 0} сурагч)</span>
        </div>

        {labels.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {labels.slice(0, 3).map((label) => (
              <span key={label} style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: 'var(--c-chip)', color: 'var(--c-text-2)' }}>
                {label}
              </span>
            ))}
          </div>
        )}

        {/* Progress */}
        <div style={{ marginTop: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
            <span style={{ color: 'var(--c-text-dim)' }}>Ахиц</span>
            <span style={{ fontWeight: 700, color: progress >= 50 ? '#34d399' : '#818cf8' }}>{progress}%</span>
          </div>
          <div style={{ height: 6, borderRadius: 99, background: 'var(--c-progress-track)', overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 99, width: `${progress}%`, background: progress >= 50 ? 'linear-gradient(90deg,#10B981,#34D399)' : 'linear-gradient(90deg,#6366F1,#2D8CFF)', transition: 'width 0.4s' }} />
          </div>
        </div>

        {/* Quiz score */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 12, background: avgQuizScore >= 80 ? 'rgba(52,211,153,0.1)' : avgQuizScore > 0 ? 'rgba(245,158,11,0.1)' : 'var(--c-subtle)' }}>
          <span style={{ fontSize: 12, color: 'var(--c-text-muted)' }}>Шалгалтын дундаж</span>
          <span style={{ fontSize: 13, fontWeight: 800, color: avgQuizScore >= 80 ? '#34d399' : avgQuizScore > 0 ? '#F59E0B' : 'var(--c-text-dim)' }}>
            {avgQuizScore > 0 ? `${avgQuizScore}%` : '—'}
          </span>
        </div>

        <Link href={`/student/teachers/${teacher.id}`} style={{ display: 'block', padding: '9px', borderRadius: 12, textAlign: 'center', textDecoration: 'none', background: 'linear-gradient(135deg,#6366F1,#2D8CFF)', color: 'white', fontWeight: 600, fontSize: 13, marginTop: 8 }}>
          Хичээлүүд үзэх
        </Link>
      </div>
    </div>
  );
}

export default function DashboardContentPage() {
  const { user } = useUser();
  const name = user?.firstName ?? 'Та';
  const storedUser = getStoredUser();
  const studentId = storedUser?.id ?? '';

  const { data, loading } = useQuery(STUDENT_DASHBOARD_QUERY, {
    variables: { studentId },
    skip: !studentId,
  });

  const teachers = data?.subscribedTeachers ?? [];
  const enrollments = data?.enrollments ?? [];

  const [lastLesson, setLastLesson] = useState<{
    lessonId: string;
    lessonTitle: string;
    lessonType: string;
    teacherId: string;
    timestamp: number;
  } | null>(null);

  useEffect(() => {
    if (!studentId) return;
    try {
      const stored = localStorage.getItem(`last_lesson_${studentId}`);
      if (stored) setLastLesson(JSON.parse(stored));
    } catch {}
  }, [studentId]);

  const lastLessonTeacher = useMemo(
    () => lastLesson ? (teachers.find((t: any) => t.id === lastLesson.teacherId) ?? null) : null,
    [lastLesson, teachers],
  );

  const totalLessons = useMemo(
    () => teachers.reduce((sum: number, t: any) => sum + (t.lessons?.length ?? 0), 0),
    [teachers],
  );

  const avgProgress = useMemo(() => {
    if (enrollments.length === 0) return 0;
    return Math.round(enrollments.reduce((sum: number, e: any) => sum + e.progress, 0) / enrollments.length);
  }, [enrollments]);

  const stats = [
    { label: 'Нийт хичээл',     value: String(totalLessons),    unit: 'хичээл', color: '#818cf8', bg: 'rgba(99,102,241,0.15)' },
    { label: 'Захиалсан багш',  value: String(teachers.length), unit: 'багш',   color: '#34d399', bg: 'rgba(52,211,153,0.12)' },
    { label: 'Ерөнхий ахиц',   value: String(avgProgress),     unit: 'хувь',   color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  ];

  if (loading) {
    return (
      <main style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ height: 40, background: 'var(--c-card)', borderRadius: 12, width: 192, border: '1px solid var(--c-border)' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
            {[...Array(3)].map((_, i) => <div key={i} style={{ background: 'var(--c-card)', borderRadius: 20, height: 96, border: '1px solid var(--c-border)' }} />)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
            {[...Array(3)].map((_, i) => <div key={i} style={{ background: 'var(--c-card)', borderRadius: 20, height: 340, border: '1px solid var(--c-border)' }} />)}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={{ flex: 1, overflowY: 'auto', padding: 24, fontFamily: "'Nunito Sans', system-ui, sans-serif" }}>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Welcome */}
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: 'var(--c-text)', margin: '0 0 4px' }}>Сайн уу, {name} 👋</h1>
          <p style={{ fontSize: 14, color: 'var(--c-text-muted)', margin: 0 }}>
            {teachers.length > 0 ? `${teachers.length} багшийн хичээлд суралцаж байна.` : 'Өнөөдөр багш захиалаад суралцаж эхлээрэй!'}
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
          {stats.map(({ label, value, unit, color, bg }) => (
            <div key={label} style={{ background: 'var(--c-card)', borderRadius: 20, display: 'flex', justifyContent: 'space-between', paddingRight: 70, padding: 16, alignItems: 'center', height: 120, border: '1px solid var(--c-border)' }}>
              <div style={{ background: bg, borderRadius: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 22, color, padding: 8, minWidth: 80, height: '100%' }}>
                {value || '0'}
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text-muted)' }}>{unit}</span>
              </div>
              <p style={{ fontSize: 14, color: 'var(--c-text-muted)', margin: 0 }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Last viewed lesson */}
        {lastLesson && lastLessonTeacher && (
          <div style={{ background: 'var(--c-card)', borderRadius: 20, padding: 16, border: '1px solid var(--c-border)' }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--c-text-dim)', marginBottom: 12, margin: '0 0 12px' }}>Үргэлжлүүлэх</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0, background: `${lastLessonTeacher.color ?? '#6366F1'}20` }}>
                {TYPE_ICON[lastLesson.lessonType] ?? '📁'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-text)', margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{lastLesson.lessonTitle}</p>
                <p style={{ fontSize: 12, color: lastLessonTeacher.color ?? '#6366F1', fontWeight: 600, margin: 0 }}>
                  {lastLessonTeacher.name} · {TYPE_LABEL[lastLesson.lessonType] ?? lastLesson.lessonType}
                </p>
              </div>
              <Link href={`/student/teachers/${lastLesson.teacherId}`} style={{ background: 'linear-gradient(135deg,#6366F1,#2D8CFF)', color: 'white', borderRadius: 12, padding: '8px 18px', fontSize: 13, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
                ▶ Үргэлжлүүлэх
              </Link>
            </div>
          </div>
        )}

        {/* Teachers grid */}
        {teachers.length === 0 ? (
          <div style={{ background: 'var(--c-card)', borderRadius: 20, padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', border: '1px solid var(--c-border)' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🎓</div>
            <p style={{ fontWeight: 700, fontSize: 15, color: 'var(--c-text)', margin: '0 0 6px' }}>Одоохондоо захиалга байхгүй байна</p>
            <p style={{ fontSize: 13, color: 'var(--c-text-dim)', margin: 0 }}>Багш хайж, захиалаарай</p>
          </div>
        ) : (
          <>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text-muted)', margin: 0 }}>Захиалсан багшид</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
              {teachers.map((t: any) => {
                const enrollment = enrollments.find((e: any) => e.teacherId === t.id);
                return <TeacherCard key={t.id} teacher={t} progress={enrollment?.progress ?? 0} avgQuizScore={enrollment?.avgQuizScore ?? 0} />;
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
