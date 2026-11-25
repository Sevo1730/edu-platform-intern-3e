'use client';

import Link from 'next/link';
import { getInitials } from '@/lib/utils';

interface Teacher {
  id: string;
  name: string;
  subject: string;
  bio: string;
  color: string;
  avgRating: number | null;
  subscriberCount: number;
  profileImage?: string | null;
  lessons: { id: string; label: string }[];
}

interface Props {
  teacher: Teacher;
}

export function TeacherCard({ teacher }: Props) {
  const labels = [...new Set(teacher.lessons.map(l => l.label).filter(Boolean))];

  return (
    <div
      style={{ background: 'var(--c-card)', borderRadius: 20, overflow: 'hidden', border: '1px solid var(--c-border)', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s, box-shadow 0.2s' }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
    >
      {/* Banner */}
      <div
        style={{ position: 'relative', height: 176, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg, ${teacher.color}ee 0%, ${teacher.color}88 100%)` }}
      >
        {teacher.profileImage ? (
          <img src={teacher.profileImage} alt={teacher.name} style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(255,255,255,0.55)', userSelect: 'none' }} />
        ) : (
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.22)', border: '3px solid rgba(255,255,255,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: 24, userSelect: 'none' }}>
            {getInitials(teacher.name)}
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Name + checkmark */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
          <p style={{ fontWeight: 700, fontSize: 15, color: 'var(--c-text)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{teacher.name}</p>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="10" cy="10" r="10" fill="#3B82F6" />
            <path d="M6 10.5l2.5 2.5 5.5-5.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Subject */}
        <p style={{ fontSize: 13, fontWeight: 600, color: teacher.color, margin: '0 0 8px' }}>{teacher.subject}</p>

        {/* Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <span style={{ color: '#FBBF24', fontSize: 14 }}>★</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--c-text)' }}>{teacher.avgRating != null ? Number(teacher.avgRating).toFixed(1) : '0.0'}</span>
          <span style={{ fontSize: 13, color: 'var(--c-text-dim)' }}>({teacher.subscriberCount.toLocaleString()} сурагч)</span>
        </div>

        {/* Bio */}
        <p style={{ fontSize: 13, lineHeight: 1.55, color: 'var(--c-text-muted)', margin: '0 0 12px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{teacher.bio}</p>

        {/* Labels */}
        {labels.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
            {labels.slice(0, 2).map(label => (
              <span key={label} style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: 'var(--c-chip)', color: 'var(--c-text-2)' }}>{label}</span>
            ))}
            {labels.length > 2 && (
              <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: 'var(--c-chip)', color: 'var(--c-text-dim)' }}>+{labels.length - 2}</span>
            )}
          </div>
        )}

        {/* Button */}
        <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
          <Link
            href={`/student/teachers/${teacher.id}`}
            style={{ flex: 1, padding: '10px', borderRadius: 12, fontSize: 13, fontWeight: 600, textAlign: 'center', textDecoration: 'none', border: '1px solid var(--c-border-strong)', color: 'var(--c-text-2)', background: 'transparent' }}
          >
            Дэлгэрэнгүй
          </Link>
        </div>
      </div>
    </div>
  );
}
