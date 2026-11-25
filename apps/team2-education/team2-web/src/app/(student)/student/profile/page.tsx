'use client';

import { useState, useRef } from 'react';
import { useUser, useClerk } from '@clerk/nextjs';
import Link from 'next/link';

// ── Icons ──────────────────────────────────────────────────────────────────────

const HomeIco = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);
const SearchIco = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const ChatIco = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);
const SettingsIco = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);
const LogoutIco = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const UploadIco = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
  </svg>
);
const TrashIco = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const SparkIco = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l1.09 3.26L16.5 7.5l-3.41 1.24L12 12l-1.09-3.26L7.5 7.5l3.41-1.24z"/>
    <path d="M19 13l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z"/>
  </svg>
);
const EyeIco = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);

// ── Nav items (student) ────────────────────────────────────────────────────────

const NAV = [
  { href: '/home',              label: 'Нүүр хуудас',        Icon: HomeIco,     exact: true  },
  { href: '/student',           label: 'Багш хайх',           Icon: SearchIco,   exact: true  },
  { href: '/student/community', label: 'Нийгэмлэг',           Icon: ChatIco,     exact: false },
  { href: '/student/settings',  label: 'Төлбөрийн тохиргоо', Icon: SettingsIco, exact: false },
] as const;

// ── Preset avatar colors ───────────────────────────────────────────────────────

const PRESETS = [
  '#9B59B6', '#F39C12', '#2ECC71', '#E74C3C', '#3498DB', '#E91E8C', '#1ABC9C',
];

// ── Subjects ──────────────────────────────────────────────────────────────────

const SUBJECTS = ['Математик', 'Физик', 'Хими', 'Биологи', 'Түүх', 'Англи хэл', 'Программчлал', 'Эдийн засаг'];

// ── AI topic chips ─────────────────────────────────────────────────────────────

const AI_TOPICS = [
  { icon: '📖', title: 'Сэдэв', sub: 'geometr' },
  { icon: '∏',  title: 'Хүрээ', sub: 'algebra' },
  { icon: '🎯', title: 'Арга барил', sub: 'dasgal ajil' },
  { icon: '📚', title: 'Зорилгот', sub: '10r angiin huuhed' },
];

// ── Page ──────────────────────────────────────────────────────────────────────

export default function StudentProfilePage() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const fileRef = useRef<HTMLInputElement>(null);

  const [subject, setSubject]   = useState('Хими');
  const [bio, setBio]           = useState('');
  const [uploadedImg, setUpImg] = useState<string | null>(null);
  const [pickedColor, setColor] = useState(PRESETS[0]);
  const [saved, setSaved]       = useState(false);

  const displayName = user?.fullName ?? user?.firstName ?? 'Оюутан';
  const initial     = displayName[0]?.toUpperCase() ?? 'О';

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => setUpImg(ev.target?.result as string);
    r.readAsDataURL(f);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  // ── card style ──────────────────────────────────────────────────────────────
  const card: React.CSSProperties = {
    background: 'var(--c-card)',
    borderRadius: 14,
    border: '1px solid rgba(255,255,255,0.07)',
    padding: '20px 22px',
    marginBottom: 14,
  };

  const inp: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box' as const,
    background: 'var(--c-input)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10, padding: '10px 14px',
    color: '#e2e8f0', fontSize: 14, outline: 'none',
    fontFamily: 'inherit',
    boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.4)',
    transition: 'border-color 0.18s',
  };

  const lbl: React.CSSProperties = {
    fontSize: 12, fontWeight: 600,
    color: 'rgba(255,255,255,0.45)',
    display: 'block', marginBottom: 6,
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      height: '100vh', background: 'var(--c-bg)',
      fontFamily: "'Nunito Sans', system-ui, sans-serif",
      color: '#e2e8f0', overflow: 'hidden',
    }}>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header style={{
        background: '#1A1A2E',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        height: 58, flexShrink: 0,
        display: 'flex', alignItems: 'center',
        paddingLeft: 24, paddingRight: 24, gap: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 196 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8, overflow: 'hidden',
            background: 'linear-gradient(135deg,#6366F1,#2D8CFF)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <img src="/Logo.png" width={20} height={20} alt="logo" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 14, color: 'white' }}>OnlyStudents</span>
        </div>

        <div style={{ flex: 1 }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderLeft: '1px solid rgba(255,255,255,0.12)', paddingLeft: 16 }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: uploadedImg ? 'transparent' : pickedColor,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 13, color: 'white',
            overflow: 'hidden', flexShrink: 0,
          }}>
            {uploadedImg
              ? <img src={uploadedImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
              : initial}
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>{displayName}</span>
          <button
            onClick={() => signOut({ redirectUrl: '/login' })}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.35)', marginLeft: 4 }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#f87171'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.35)'}
          >
            <LogoutIco />
          </button>
        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── Sidebar ──────────────────────────────────────────────────────── */}
        <aside style={{
          width: 210, flexShrink: 0,
          background: 'var(--c-surface)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', flexDirection: 'column',
          overflowY: 'auto',
        }}>
          <nav style={{ padding: 8, flex: 1 }}>
            {NAV.map(({ href, label, Icon, exact }) => {
              const active = exact
                ? (typeof window !== 'undefined' && window.location.pathname === href)
                : false;

              return (
                <Link key={href} href={href as any} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px', borderRadius: 12, marginBottom: 2,
                  textDecoration: 'none',
                  background: active ? 'rgba(124,58,237,0.2)' : 'transparent',
                  color: active ? '#c084fc' : 'rgba(255,255,255,0.5)',
                  fontSize: 14, fontWeight: 600,
                  transition: 'all 0.15s',
                  border: active ? '1px solid rgba(168,85,247,0.2)' : '1px solid transparent',
                }}
                  onMouseEnter={e => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)';
                      (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.8)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.background = 'transparent';
                      (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.5)';
                    }
                  }}
                >
                  <span style={{ color: active ? '#c084fc' : 'rgba(255,255,255,0.35)', flexShrink: 0 }}>
                    <Icon />
                  </span>
                  <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Bottom user info */}
          <div style={{
            padding: '12px 14px', borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: pickedColor,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 13, color: 'white', flexShrink: 0,
              overflow: 'hidden',
            }}>
              {uploadedImg
                ? <img src={uploadedImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                : initial}
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.8)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {displayName}
              </p>
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: 0 }}>Student account</p>
            </div>
          </div>
        </aside>

        {/* ── Main ─────────────────────────────────────────────────────────── */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '28px 28px 40px' }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--c-text)', margin: '0 0 4px' }}>Миний профайл</h1>
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14, margin: '0 0 24px' }}>
            Оюутнууд таныг хэрхэн харах вэ
          </p>

          {/* Үндсэн мэдээлэл */}
          <div style={card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(168,85,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--c-text)' }}>Үндсэн мэдээлэл</span>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={lbl}>Хичээлийн чиглэл</label>
              <div style={{ position: 'relative' }}>
                <select
                  style={{ ...inp, cursor: 'pointer', paddingRight: 36 }}
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  onFocus={e => (e.target.style.borderColor = 'rgba(168,85,247,0.5)')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
                >
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', fontSize: 12, pointerEvents: 'none' }}>▾</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label style={{ ...lbl, marginBottom: 0 }}>Намтар</label>
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)' }}>{bio.length}/200</span>
              </div>
              <textarea
                style={{ ...inp, height: 110, resize: 'vertical', lineHeight: 1.6 }}
                placeholder="Өөрийнхөө тухай товч бичнэ үү..."
                maxLength={200}
                value={bio}
                onChange={e => setBio(e.target.value)}
                onFocus={e => (e.target.style.borderColor = 'rgba(168,85,247,0.5)')}
                onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
              />
            </div>
          </div>

          {/* Профайл зураг */}
          <div style={card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(168,85,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--c-text)' }}>Профайл зураг</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              {/* Avatar preview */}
              <div style={{
                width: 72, height: 72, borderRadius: '50%', flexShrink: 0,
                background: uploadedImg ? 'transparent' : pickedColor,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: 24, color: 'white',
                border: '2px solid rgba(168,85,247,0.35)',
                boxShadow: '0 0 0 4px rgba(124,58,237,0.1)',
                overflow: 'hidden',
              }}>
                {uploadedImg
                  ? <img src={uploadedImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="avatar" />
                  : initial}
              </div>

              <div style={{ flex: 1 }}>
                <button
                  onClick={() => fileRef.current?.click()}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 10, padding: '9px 16px',
                    color: '#e2e8f0', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                    marginBottom: 8,
                  }}
                >
                  <UploadIco />
                  Зураг сонгох
                </button>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: '0 0 6px' }}>
                  JPG, PNG, WebP. Хамгийн их 5MB
                </p>
                {uploadedImg && (
                  <button
                    onClick={() => setUpImg(null)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 5,
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#f87171', fontSize: 12, fontWeight: 600, padding: 0,
                    }}
                  >
                    <TrashIco /> Зураг устгах
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Аватарын өнгө */}
          <div style={card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(168,85,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/>
                  <line x1="4.93" y1="4.93" x2="9.17" y2="9.17"/>
                  <line x1="14.83" y1="14.83" x2="19.07" y2="19.07"/>
                  <line x1="14.83" y1="9.17" x2="19.07" y2="4.93"/>
                  <line x1="4.93" y1="19.07" x2="9.17" y2="14.83"/>
                </svg>
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--c-text)' }}>Аватарын өнгө</span>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {PRESETS.map(color => (
                <button
                  key={color}
                  onClick={() => { setColor(color); setUpImg(null); }}
                  style={{
                    width: 44, height: 44, borderRadius: '50%', background: color,
                    border: pickedColor === color && !uploadedImg
                      ? '3px solid white'
                      : '3px solid transparent',
                    cursor: 'pointer', padding: 0, outline: 'none',
                    boxShadow: pickedColor === color && !uploadedImg
                      ? `0 0 0 2px ${color}, 0 4px 12px rgba(0,0,0,0.5)`
                      : '0 2px 8px rgba(0,0,0,0.4)',
                    transition: 'all 0.18s',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Профайл хадгалах */}
          <button
            onClick={handleSave}
            style={{
              width: '100%', padding: '13px', borderRadius: 12,
              background: saved ? '#10b981' : 'var(--c-card)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: saved ? 'white' : 'rgba(255,255,255,0.7)',
              fontSize: 14, fontWeight: 700, cursor: 'pointer',
              marginBottom: 10, transition: 'all 0.25s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            {saved ? '✓ Хадгалагдлаа' : 'Профайл хадгалах'}
          </button>

          {/* AI Chatbot */}
          <button style={{
            width: '100%', padding: '13px', borderRadius: 12, border: 'none',
            background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
            color: 'white', fontSize: 14, fontWeight: 700, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
          }}>
            <SparkIco />
            AI Chatbot тохиргоо
          </button>
        </main>

        {/* ── Right panel ──────────────────────────────────────────────────── */}
        <aside style={{
          width: 300, flexShrink: 0,
          borderLeft: '1px solid rgba(255,255,255,0.06)',
          overflowY: 'auto',
          padding: '28px 18px',
          background: 'var(--c-bg)',
          display: 'flex', flexDirection: 'column', gap: 14,
        }}>

          {/* Урдчилан харах */}
          <div style={{
            background: 'var(--c-card)',
            borderRadius: 14,
            border: '1px solid rgba(255,255,255,0.07)',
            padding: '18px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <div style={{ width: 24, height: 24, borderRadius: 7, background: 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <EyeIco />
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--c-text)' }}>Урдчилан харах</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%', flexShrink: 0,
                background: uploadedImg ? 'transparent' : pickedColor,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: 18, color: 'white',
                border: '2px solid rgba(255,255,255,0.15)',
                overflow: 'hidden',
              }}>
                {uploadedImg
                  ? <img src={uploadedImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                  : initial}
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 15, margin: '0 0 2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {displayName}
                </p>
                <p style={{ color: '#a855f7', fontSize: 12, fontWeight: 600, margin: '0 0 3px' }}>{subject}</p>
                {bio && (
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, margin: 0, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as any, overflow: 'hidden' }}>
                    {bio}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Профайл төлөв */}
          <div style={{
            background: 'var(--c-card)',
            borderRadius: 14,
            border: '1px solid rgba(255,255,255,0.07)',
            padding: '18px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 24, height: 24, borderRadius: 7, background: 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--c-text)' }}>Профайл төлөв</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
                <span style={{ fontSize: 11, color: '#10b981', fontWeight: 600 }}>Идэвхтэй</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
              {[
                { value: '3', label: 'хичээл', color: '#a855f7' },
                { value: '4', label: 'оюутан', color: '#a855f7' },
                { value: '3.8', label: 'үнэлгээ', color: '#a855f7' },
              ].map(s => (
                <div key={s.label} style={{
                  background: 'var(--c-input)',
                  borderRadius: 10, padding: '12px 10px', textAlign: 'center',
                  border: '1px solid rgba(255,255,255,0.05)',
                }}>
                  <p style={{ fontSize: 20, fontWeight: 800, color: s.color, margin: '0 0 2px' }}>{s.value}</p>
                  <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', margin: 0, letterSpacing: 0.3 }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* AI preview */}
          <div style={{
            background: 'var(--c-card)',
            borderRadius: 14,
            border: '1px solid rgba(255,255,255,0.07)',
            padding: '18px',
            flex: 1,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <div style={{ width: 24, height: 24, borderRadius: 7, background: 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <SparkIco />
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--c-text)' }}>AI preview</span>
            </div>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: '0 0 14px', lineHeight: 1.5 }}>
              Оюутан асуух үед chatbot доорх мэдээлэлд тулгуурлана.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {AI_TOPICS.map((t, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  background: 'var(--c-input)',
                  borderRadius: 10, padding: '11px 13px',
                  border: '1px solid rgba(255,255,255,0.05)',
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                    background: 'rgba(124,58,237,0.15)',
                    border: '1px solid rgba(168,85,247,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, color: '#c084fc', fontWeight: 700,
                  }}>
                    {t.icon === '∏' ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="6" y1="20" x2="8" y2="4"/><line x1="16" y1="20" x2="18" y2="4"/>
                        <line x1="4" y1="7" x2="20" y2="7"/>
                      </svg>
                    ) : t.icon}
                  </div>
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#e2e8f0', margin: '0 0 1px' }}>{t.title}</p>
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: 0 }}>{t.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <style>{`
        option { background: #1a1a2e !important; color: #e2e8f0 !important; }
        ::placeholder { color: rgba(255,255,255,0.18) !important; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}
