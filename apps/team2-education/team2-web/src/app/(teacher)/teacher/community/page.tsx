'use client';

import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { getStoredUser } from '@/lib/auth';
import { COMMUNITY_MESSAGES_QUERY, ADD_COMMUNITY_MESSAGE_MUTATION } from '@/lib/graphql/operations';
import { JSX } from 'react/jsx-runtime';

export default function CommunityPage() {
  const user = getStoredUser();
  const teacherId = user?.id ?? '';
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data, refetch, startPolling, stopPolling } = useQuery(COMMUNITY_MESSAGES_QUERY, {
    variables: { teacherId },
    skip: !teacherId,
  });

  const [addCommunityMessage, { loading }] = useMutation(ADD_COMMUNITY_MESSAGE_MUTATION);

  useEffect(() => {
    if (teacherId) startPolling(3000);
    return () => stopPolling();
  }, [teacherId, startPolling, stopPolling]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [data]);

  const messages = data?.communityMessages ?? [];

  async function send() {
    if (!input.trim() || !teacherId || !user?.id) return;
    await addCommunityMessage({ variables: { teacherId, userId: user.id, text: input.trim() } });
    setInput('');
    refetch();
  }

  function formatDate(dateStr: string) {
    const d = new Date(dateStr), today = new Date(), yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Өнөөдөр';
    if (d.toDateString() === yesterday.toDateString()) return 'Өчигдөр';
    return d.toLocaleDateString('mn-MN', { month: 'long', day: 'numeric' });
  }

  function formatTime(dateStr: string) {
    return new Date(dateStr).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' });
  }

  const userColors: Record<string, string> = {};
  const palette = ['#7c3aed','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444'];
  messages.forEach((m: any) => {
    if (!userColors[m.userId]) userColors[m.userId] = palette[Object.keys(userColors).length % palette.length];
  });

  type Msg = { id: string; userId: string; userName: string; text: string; createdAt: string };

  function renderMessages() {
    const elements: JSX.Element[] = [];
    let lastDate = '', lastUserId = '';

    messages.forEach((m: Msg, i: number) => {
      const dateLabel = formatDate(m.createdAt);
      const isMe = m.userId === user?.id;
      const isFirst = lastUserId !== m.userId;
      lastUserId = m.userId;

      if (dateLabel !== lastDate) {
        lastDate = dateLabel;
        elements.push(
          <div key={`date-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--c-divider)' }} />
            <span style={{ background: 'var(--c-chip)', color: 'var(--c-text-muted)', fontSize: 11, fontWeight: 500, padding: '3px 12px', borderRadius: 99, border: '1px solid var(--c-border)' }}>
              {dateLabel}
            </span>
            <div style={{ flex: 1, height: 1, background: 'var(--c-divider)' }} />
          </div>
        );
      }

      elements.push(
        <div key={m.id} style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flexDirection: isMe ? 'row-reverse' : 'row', marginTop: isFirst ? 14 : 3 }}>
          {!isMe && (
            <div style={{ width: 30, height: 30, flexShrink: 0, marginBottom: 2 }}>
              {isFirst ? (
                <div style={{ width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: 11, background: userColors[m.userId] || '#7c3aed' }}>
                  {m.userName?.[0]?.toUpperCase() ?? '?'}
                </div>
              ) : <div style={{ width: 30, height: 30 }} />}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
            {!isMe && isFirst && (
              <span style={{ color: userColors[m.userId] || '#a855f7', fontSize: 11, fontWeight: 600, marginBottom: 3, marginLeft: 4 }}>
                {m.userName}
              </span>
            )}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
              <div style={{
                padding: '10px 14px', fontSize: 13, lineHeight: 1.55,
                borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                background: isMe ? 'linear-gradient(135deg,#7c3aed,#a855f7)' : 'var(--c-chat-other)',
                color: isMe ? 'white' : 'var(--c-text)',
                border: isMe ? 'none' : '1px solid var(--c-border)',
                boxShadow: isMe ? '0 2px 12px rgba(124,58,237,0.35)' : '0 1px 4px rgba(0,0,0,0.3)',
              }}>
                {m.text}
              </div>
              <span style={{ color: 'var(--c-text-dim)', fontSize: 10, whiteSpace: 'nowrap' }}>
                {formatTime(m.createdAt)}
              </span>
            </div>
          </div>
        </div>
      );
    });

    return elements;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--c-bg)', fontFamily: "'Nunito Sans', system-ui, sans-serif" }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', background: 'var(--c-surface)', borderBottom: '1px solid var(--c-divider)', boxShadow: '0 1px 8px rgba(0,0,0,0.3)' }}>
        <div style={{ position: 'relative' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: 14, background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}>
            {user?.name?.[0]?.toUpperCase() ?? 'N'}
          </div>
          <span style={{ position: 'absolute', bottom: 0, right: 0, width: 11, height: 11, borderRadius: '50%', background: '#10b981', border: '2px solid var(--c-surface)', boxShadow: '0 0 6px #10b981' }} />
        </div>
        <div>
          <h1 style={{ fontWeight: 700, fontSize: 15, color: 'var(--c-text)', margin: 0, lineHeight: 1.2 }}>
            {user?.name ?? 'Та'}-ийн Group Chat
          </h1>
          <p style={{ fontSize: 12, color: '#10b981', margin: '2px 0 0', fontWeight: 500 }}>
            ● Идэвхтэй · {messages.length} мессеж
          </p>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', scrollbarWidth: 'thin', scrollbarColor: 'var(--c-scrollbar) transparent' }}>
        {messages.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(168,85,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="26" height="26" fill="none" stroke="#a855f7" strokeWidth="1.5" viewBox="0 0 24 24">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <p style={{ fontWeight: 600, fontSize: 14, color: 'var(--c-text)', margin: 0 }}>Мессеж байхгүй байна</p>
            <p style={{ fontSize: 12, color: 'var(--c-text-dim)', margin: 0, textAlign: 'center', maxWidth: 200 }}>
              Оюутнуудад анхны мессежийг илгээгээрэй
            </p>
          </div>
        ) : (
          <div>
            {renderMessages()}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: '12px 16px', background: 'var(--c-surface)', borderTop: '1px solid var(--c-divider)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 16, background: 'var(--c-input)', border: '1px solid var(--c-border)' }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder="Оюутнуудад мессеж бичих..."
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 13, color: 'var(--c-text)', fontFamily: 'inherit' }}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            style={{
              flexShrink: 0, width: 36, height: 36, borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: input.trim() ? 'linear-gradient(135deg,#7c3aed,#a855f7)' : 'var(--c-chip)',
              color: input.trim() ? 'white' : 'var(--c-text-dim)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.15s',
              boxShadow: input.trim() ? '0 2px 10px rgba(124,58,237,0.35)' : 'none',
              opacity: loading ? 0.7 : 1,
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        ::placeholder { color: var(--c-placeholder) !important; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: var(--c-scrollbar); border-radius: 3px; }
      `}</style>
    </div>
  );
}
