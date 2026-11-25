'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useClerk, useUser } from '@clerk/nextjs';
import { useTheme } from '@/lib/theme';

// ─── Icons ────────────────────────────────────────────────────────────────────

const HomeIco = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const BookIco = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

const TrendIco = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const ChatIco = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const SettingsIco = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const LogoutIco = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

// ─── Sidebar navigation ───────────────────────────────────────────────────────

const SIDEBAR_ITEMS = [
  {
    href: '/teacher',
    label: 'Нүүр хуудас',
    Icon: HomeIco,
    badge: null,
    exact: true,
  },
  {
    href: '/teacher/lessons',
    label: 'Хичээлүүд',
    Icon: BookIco,
    badge: null,
    exact: false,
  },
  {
    href: '/teacher/analytics',
    label: 'Analysis',
    Icon: TrendIco,
    badge: null,
    exact: false,
  },
  {
    href: '/teacher/community',
    label: 'Чат',
    Icon: ChatIco,
    badge: null,
    exact: false,
  },
  {
    href: '/teacher/settings',
    label: 'Төлбөрийн тохиргоо',
    Icon: SettingsIco,
    badge: null,
    exact: false,
  },
] as const;

// ─── Layout ───────────────────────────────────────────────────────────────────

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { signOut } = useClerk();
  const { user } = useUser();

  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';

  const displayName = user?.username || user?.firstName || 'Багш';
  const initial = displayName[0]?.toUpperCase() ?? 'Б';

  const isActive = (href: string | null, exact: boolean) => {
    if (!href) return false;
    return exact
      ? pathname === href
      : pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <div
      className="flex flex-col h-screen overflow-hidden"
      style={{
        background: 'var(--c-bg)',
        fontFamily: "'Nunito Sans', system-ui, sans-serif",
      }}
    >
      <header
        className="flex items-center gap-4 px-6 flex-shrink-0"
        style={{
          background: 'var(--c-header)',
          borderBottom: '1px solid var(--c-header-border)',
          height: 58,
        }}
      >
        {/* Logo */}
        <Link
          href="/teacher"
          className="flex items-center gap-2 flex-shrink-0"
          style={{ minWidth: 196 }}
        >
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-black text-xs"
            style={{ background: 'linear-gradient(135deg,#6366F1,#2D8CFF)' }}
          >
            <img
              src="/Logo.png"
              width={20}
              height={20}
              className="margin-1"
              alt="logo"
            />
          </div>
          <span className="font-bold text-sm" style={{ color: 'var(--c-header-text)' }}>OnlyStudents</span>
        </Link>

        <div className="flex-1" />

        <div className="flex items-center gap-3">
          {/* Theme toggle */}
          <button
            onClick={toggle}
            title={isDark ? 'Цайвар горим' : 'Харанхуй горим'}
            style={{
              width: 36, height: 36, borderRadius: '50%', border: '1px solid var(--c-border-strong)',
              background: 'var(--c-chip)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, transition: 'background 0.15s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--c-hover)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--c-chip)'; }}
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          {/* Avatar + logout */}
          <div
            className="flex items-center gap-2.5 pl-3"
            style={{ borderLeft: '1px solid var(--c-border-strong)' }}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#6366F1,#2D8CFF)' }}
            >
              {initial}
            </div>
            <p className="text-sm font-bold max-w-32 truncate" style={{ color: 'var(--c-header-text)' }}>
              {displayName}
            </p>
            <button
              onClick={() => signOut({ redirectUrl: '/login' })}
              title="Гарах"
              className="ml-1 transition-colors"
              style={{ color: 'var(--c-text-dim)' }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLElement).style.color = '#F87171')
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLElement).style.color = 'var(--c-text-dim)')
              }
            >
              <LogoutIco />
            </button>
          </div>
        </div>
      </header>

      {/* ── BODY: sidebar + main ─────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── SIDEBAR ─────────────────────────────────────────────────────── */}
        <aside
          className="flex-shrink-0 flex flex-col overflow-y-auto overflow-x-hidden"
          style={{
            width: 210,
            background: 'var(--c-surface)',
            borderRight: '1px solid var(--c-divider)',
          }}
        >
          <nav className="p-2 flex-1">
            {SIDEBAR_ITEMS.map(({ href, label, Icon, badge, exact }) => {
              const active = isActive(href as string | null, exact as boolean);

              const activeNavBg     = isDark ? 'rgba(124,58,237,0.18)' : 'rgba(124,58,237,0.1)';
              const activeNavBorder = isDark ? 'rgba(168,85,247,0.2)'  : 'rgba(124,58,237,0.25)';
              const activeNavColor  = isDark ? '#c084fc'               : '#7c3aed';
              const inactiveColor   = isDark ? 'rgba(255,255,255,0.55)': '#5a6a8a';
              const iconColor       = isDark ? 'rgba(255,255,255,0.35)': '#9aaac5';
              const hoverBg         = isDark ? 'rgba(255,255,255,0.05)': '#f5f0ff';

              const cls =
                'w-full flex items-center rounded-xl text-sm font-medium mb-0.5 transition-all overflow-hidden whitespace-nowrap';
              const style: React.CSSProperties = {
                background: active ? activeNavBg : 'transparent',
                color: active ? activeNavColor : href ? inactiveColor : 'rgba(160,176,200,0.6)',
                cursor: href ? 'pointer' : 'default',
                padding: '10px 12px',
                justifyContent: 'flex-start',
                gap: 12,
                border: active ? `1px solid ${activeNavBorder}` : '1px solid transparent',
              };

              const inner = (
                <>
                  <span
                    className="flex-shrink-0"
                    style={{ color: active ? activeNavColor : href ? iconColor : 'rgba(160,176,200,0.4)' }}
                  >
                    <Icon />
                  </span>
                  <span className="flex-1 truncate">{label}</span>
                  {badge != null && (
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
                      style={{ background: '#EF4444', fontSize: 10 }}
                    >
                      {badge}
                    </span>
                  )}
                  {!href && (
                    <span
                      className="text-xs px-1.5 py-0.5 rounded-full flex-shrink-0"
                      style={{
                        background: isDark ? 'rgba(255,255,255,0.05)' : '#f0f4ff',
                        color: isDark ? 'rgba(255,255,255,0.25)' : '#a0b0c8',
                        fontSize: 9,
                      }}
                    >
                      Удахгүй
                    </span>
                  )}
                </>
              );

              if (!href) {
                return (
                  <div key={label} className={cls} style={style}>
                    {inner}
                  </div>
                );
              }
              return (
                <Link
                  key={label}
                  href={href as any}
                  className={cls}
                  style={style}
                  onMouseEnter={(e) => {
                    if (!active)
                      (e.currentTarget as HTMLElement).style.background = hoverBg;
                  }}
                  onMouseLeave={(e) => {
                    if (!active)
                      (e.currentTarget as HTMLElement).style.background = 'transparent';
                  }}
                >
                  {inner}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* ── MAIN CONTENT ─────────────────────────────────────────────────── */}
        <main
          className="flex-1 overflow-y-auto"
          style={{ background: 'var(--c-bg)' }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
