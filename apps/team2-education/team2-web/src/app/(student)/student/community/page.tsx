'use client';

import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { getStoredUser } from '@/lib/auth';
import {
  SUBSCRIBED_TEACHERS_QUERY,
  COMMUNITY_MESSAGES_QUERY,
  ADD_COMMUNITY_MESSAGE_MUTATION,
} from '@/lib/graphql/operations';

export default function CommunityPage() {
  const user = getStoredUser();
  const studentId = user?.id ?? '';
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: teachersData } = useQuery(SUBSCRIBED_TEACHERS_QUERY, {
    variables: { studentId },
    skip: !studentId,
  });

  const { data: messagesData, refetch, startPolling, stopPolling } = useQuery(COMMUNITY_MESSAGES_QUERY, {
    variables: { teacherId: selectedTeacherId ?? '' },
    skip: !selectedTeacherId,
  });

  const [addCommunityMessage, { loading: sending }] = useMutation(ADD_COMMUNITY_MESSAGE_MUTATION);

  useEffect(() => {
    if (selectedTeacherId) startPolling(3000);
    else stopPolling();
    return () => stopPolling();
  }, [selectedTeacherId, startPolling, stopPolling]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesData]);

  const subscribedTeachers = teachersData?.subscribedTeachers ?? [];
  const messages = messagesData?.communityMessages ?? [];
  const selectedTeacher = subscribedTeachers.find((t: any) => t.id === selectedTeacherId);

  async function send() {
    if (!input.trim() || !selectedTeacherId || !studentId) return;
    await addCommunityMessage({ variables: { teacherId: selectedTeacherId, userId: studentId, text: input.trim() } });
    setInput('');
    refetch();
  }

  function formatTime(dateStr: string) {
    return new Date(dateStr).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' });
  }

  function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Өнөөдөр';
    if (d.toDateString() === yesterday.toDateString()) return 'Өчигдөр';
    return d.toLocaleDateString('mn-MN', { month: 'long', day: 'numeric' });
  }

  const palette = ['#7c3aed', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444'];
  const userColors: Record<string, string> = {};
  messages.forEach((m: any) => {
    if (!userColors[m.userId])
      userColors[m.userId] = palette[Object.keys(userColors).length % palette.length];
  });

  type Msg = { id: string; userId: string; userName: string; text: string; createdAt: string };

  function renderMessages() {
    const els: React.ReactNode[] = [];
    let lastDate = '';
    let lastUserId = '';

    messages.forEach((m: Msg, i: number) => {
      const dateLabel = formatDate(m.createdAt);
      const isMe = m.userId === user?.id;
      const isFirst = lastUserId !== m.userId;
      lastUserId = m.userId;

      if (dateLabel !== lastDate) {
        lastDate = dateLabel;
        els.push(
          <div key={`d-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '12px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--c-divider)' }} />
            <span style={{ fontSize: 11, color: 'var(--c-text-dim)', background: 'var(--c-hover)', padding: '2px 12px', borderRadius: 99, fontWeight: 500, border: '1px solid var(--c-divider)' }}>
              {dateLabel}
            </span>
            <div style={{ flex: 1, height: 1, background: 'var(--c-divider)' }} />
          </div>
        );
      }

      const isHovered = hoveredId === m.id;

      els.push(
        <div key={m.id}
          style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flexDirection: isMe ? 'row-reverse' : 'row', marginTop: isFirst ? 16 : 3 }}
          onMouseEnter={() => setHoveredId(m.id)}
          onMouseLeave={() => setHoveredId(null)}>

          {!isMe && (
            <div style={{ width: 32, height: 32, flexShrink: 0, marginBottom: 2 }}>
              {isFirst ? (
                <div style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: 12, background: userColors[m.userId] || '#7c3aed' }}>
                  {m.userName?.[0]?.toUpperCase()}
                </div>
              ) : <div style={{ width: 32, height: 32 }} />}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', maxWidth: '65%' }}>
            {!isMe && isFirst && (
              <span style={{ fontSize: 11, color: userColors[m.userId] || '#7c3aed', fontWeight: 600, marginBottom: 3, marginLeft: 4 }}>
                {m.userName}
              </span>
            )}

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
              <div style={{
                padding: '10px 14px', fontSize: 13, lineHeight: 1.55,
                borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                background: isMe ? 'linear-gradient(135deg,#6366F1,#2D8CFF)' : 'var(--c-chat-other)',
                color: isMe ? 'white' : 'var(--c-text)',
                border: isMe ? 'none' : '1px solid var(--c-border)',
                boxShadow: isMe ? '0 2px 12px rgba(99,102,241,0.35)' : '0 1px 4px rgba(0,0,0,0.3)',
              }}>
                {m.text}
              </div>

              {isHovered && (
                <span style={{ fontSize: 10, color: 'var(--c-text-dim)', whiteSpace: 'nowrap' }}>
                  {formatTime(m.createdAt)}
                </span>
              )}
            </div>
          </div>
        </div>
      );
    });

    return els;
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 58px)', fontFamily: "'Nunito Sans', system-ui, sans-serif" }}>

      {/* Sidebar */}
      <aside style={{ width: 280, display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--c-divider)', background: 'var(--c-surface)', flexShrink: 0 }}>
        <div style={{ padding: '18px 20px 12px', borderBottom: '1px solid var(--c-divider)' }}>
          <h2 style={{ fontWeight: 700, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--c-text)', margin: 0 }}>Group Chat</h2>
          <p style={{ fontSize: 12, color: 'var(--c-text-dim)', margin: '3px 0 0' }}>{subscribedTeachers.length} захиалсан багш</p>
        </div>

        {/* Search */}
        <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--c-divider)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 10, background: 'var(--c-subtle)', border: '1px solid var(--c-border)' }}>
            <svg width="13" height="13" fill="none" strokeWidth="2" viewBox="0 0 24 24" style={{ stroke: 'var(--c-text-dim)' }}>
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input placeholder="Хайх..." style={{ flex: 1, fontSize: 12, background: 'transparent', outline: 'none', border: 'none', color: 'var(--c-text)' }} />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {subscribedTeachers.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 10, padding: '0 24px', textAlign: 'center', paddingBottom: 64 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(99,102,241,0.15)' }}>
                <svg width="22" height="22" fill="none" stroke="#818cf8" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <p style={{ fontSize: 12, color: 'var(--c-text-dim)' }}>Нийгэмлэгийн чатад нэгдэхийн тулд багш нарыг захиалаарай.</p>
            </div>
          ) : (
            subscribedTeachers.map((t: any) => {
              const isSelected = selectedTeacherId === t.id;
              return (
                <button key={t.id}
                  onClick={() => setSelectedTeacherId(t.id)}
                  style={{
                    width: 'calc(100% - 16px)', margin: '0 8px 2px', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', textAlign: 'left', borderRadius: 12, cursor: 'pointer',
                    background: isSelected ? 'rgba(99,102,241,0.18)' : 'transparent',
                    border: isSelected ? '1px solid rgba(99,102,241,0.25)' : '1px solid transparent',
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--c-hover)'; }}
                  onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}>
                  <div style={{ position: 'relative' }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, flexShrink: 0, color: 'white', background: t.color ?? '#6366F1' }}>
                      {t.name[0]}
                    </div>
                    <span style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: '#10B981', border: '2px solid var(--c-surface)' }} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</p>
                    <p style={{ fontSize: 11, color: 'var(--c-text-dim)', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.subject}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Chat area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--c-bg)' }}>
        {selectedTeacher ? (
          <>
            {/* Chat header */}
            <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid var(--c-divider)', background: 'var(--c-surface)', boxShadow: '0 1px 8px rgba(0,0,0,0.3)' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: 13, background: selectedTeacher.color ?? '#6366F1' }}>
                  {selectedTeacher.name[0]}
                </div>
                <span style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: '#10B981', border: '2px solid var(--c-surface)' }} />
              </div>
              <div>
                <p style={{ fontWeight: 600, fontSize: 14, color: 'var(--c-text)', margin: 0 }}>{selectedTeacher.name}</p>
                <p style={{ fontSize: 12, color: '#10b981', margin: '2px 0 0', fontWeight: 500 }}>● Идэвхтэй · {messages.length} мессеж</p>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', scrollbarWidth: 'thin', scrollbarColor: 'var(--c-scrollbar) transparent' }}>
              {messages.length === 0 ? (
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="24" height="24" fill="none" stroke="#818cf8" strokeWidth="1.5" viewBox="0 0 24 24">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>
                  <p style={{ fontWeight: 600, fontSize: 14, color: 'var(--c-text)', margin: 0 }}>Мессеж байхгүй байна</p>
                  <p style={{ fontSize: 12, color: 'var(--c-text-dim)', margin: 0, textAlign: 'center', maxWidth: 180 }}>Анхны мессежийг илгээгээрэй</p>
                </div>
              ) : (
                <>
                  {renderMessages()}
                  <div ref={bottomRef} />
                </>
              )}
            </div>

            {/* Input */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--c-divider)', background: 'var(--c-surface)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 16, background: 'var(--c-input)', border: '1px solid var(--c-border)' }}>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                  placeholder="Мессеж бичих..."
                  style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 13, color: 'var(--c-text)' }}
                />
                <button
                  onClick={send}
                  disabled={sending || !input.trim()}
                  style={{
                    flexShrink: 0, width: 36, height: 36, borderRadius: '50%', border: 'none', cursor: 'pointer',
                    background: input.trim() ? 'linear-gradient(135deg,#6366F1,#2D8CFF)' : 'var(--c-chip)',
                    color: input.trim() ? 'white' : 'var(--c-text-dim)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: input.trim() ? '0 2px 10px rgba(99,102,241,0.35)' : 'none',
                    opacity: sending ? 0.7 : 1,
                  }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <svg width="28" height="28" fill="none" stroke="#818cf8" strokeWidth="1.5" viewBox="0 0 24 24">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontWeight: 600, fontSize: 14, color: 'var(--c-text)', margin: '0 0 4px' }}>Багш сонгоно уу</p>
              <p style={{ fontSize: 12, color: 'var(--c-text-dim)', margin: 0 }}>Зүүн талаас багшаа сонгоод чатлаарай</p>
            </div>
          </div>
        )}
      </div>

      <style>{`
        input::placeholder { color: var(--c-placeholder) !important; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: var(--c-scrollbar); border-radius: 3px; }
      `}</style>
    </div>
  );
}
