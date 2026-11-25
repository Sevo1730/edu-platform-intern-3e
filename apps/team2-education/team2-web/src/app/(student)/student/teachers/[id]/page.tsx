'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { LessonGroup } from '@/app/(student)/_components/LessonGroup';
import { getInitials } from '@/lib/utils';
import { getStoredUser } from '@/lib/auth';
import {
  TEACHER_QUERY,
  REVIEWS_QUERY,
  ADD_REVIEW_MUTATION,
  UNENROLL_MUTATION,
  IS_ENROLLED_QUERY,
  COMMUNITY_MESSAGES_QUERY,
  ADD_COMMUNITY_MESSAGE_MUTATION,
  CHAT_SESSION_QUERY,
  CHAT_MESSAGES_QUERY,
  SEND_CHAT_MESSAGE_MUTATION,
  SUBSCRIBERS_QUERY,
  RECORD_PROFILE_VIEW_MUTATION,
} from '@/lib/graphql/operations';

type Tab = 'lessons';

export default function TeacherProfilePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = getStoredUser();
  const studentId = user?.id ?? '';

  const [tab, setTab] = useState<Tab>('lessons');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMode, setChatMode] = useState<'ai' | 'group'>('ai');
  const [chatInput, setChatInput] = useState('');
  const [communityInput, setCommunityInput] = useState('');
  const [myRating, setMyRating] = useState(0);
  const [myReview, setMyReview] = useState('');
  const [streakDays, setStreakDays] = useState(0);
  const [hoveredMsgId, setHoveredMsgId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { data: teacherData, loading: teacherLoading } = useQuery(TEACHER_QUERY, { variables: { id } });
  const { data: reviewsData, refetch: refetchReviews } = useQuery(REVIEWS_QUERY, { variables: { teacherId: id } });
  const { data: enrolledData, loading: enrollLoading, refetch: refetchEnrolled } = useQuery(IS_ENROLLED_QUERY, {
    variables: { studentId, teacherId: id },
    skip: !studentId,
  });
  const { data: communityData, refetch: refetchCommunity, startPolling, stopPolling } = useQuery(COMMUNITY_MESSAGES_QUERY, { variables: { teacherId: id } });
  const { data: sessionData } = useQuery(CHAT_SESSION_QUERY, { variables: { teacherId: id, studentId }, skip: !studentId });
  const sessionId = sessionData?.chatSession?.id;
  const { data: chatData, refetch: refetchChat } = useQuery(CHAT_MESSAGES_QUERY, {
    variables: { sessionId: sessionId ?? '' },
    skip: !sessionId,
  });
  const { data: subscribersData } = useQuery(SUBSCRIBERS_QUERY, { variables: { teacherId: id } });

  const [unenroll] = useMutation(UNENROLL_MUTATION);
  const [addReview, { loading: reviewLoading }] = useMutation(ADD_REVIEW_MUTATION);
  const [addCommunityMessage, { loading: communityLoading }] = useMutation(ADD_COMMUNITY_MESSAGE_MUTATION);
  const [sendChatMessage, { loading: chatLoading }] = useMutation(SEND_CHAT_MESSAGE_MUTATION);
  const [recordProfileView] = useMutation(RECORD_PROFILE_VIEW_MUTATION);

  useEffect(() => {
    if (id) recordProfileView({ variables: { teacherId: id } });
  }, [id]);

  useEffect(() => {
    const key = `streak_${studentId || 'guest'}`;
    const today = new Date().toDateString();
    const stored = localStorage.getItem(key);
    if (!stored) {
      localStorage.setItem(key, JSON.stringify({ days: 1, last: today }));
      setStreakDays(1);
      return;
    }
    const { days, last } = JSON.parse(stored);
    if (last === today) { setStreakDays(days); return; }
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const newDays = last === yesterday.toDateString() ? days + 1 : 1;
    localStorage.setItem(key, JSON.stringify({ days: newDays, last: today }));
    setStreakDays(newDays);
  }, [studentId]);

  useEffect(() => {
    if (chatOpen && chatMode === 'group') startPolling(3000);
    else stopPolling();
    return () => stopPolling();
  }, [chatOpen, chatMode, startPolling, stopPolling]);

  useEffect(() => {
    if (chatOpen && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatData, communityData, chatOpen]);

  const teacher = teacherData?.teacher;
  if (teacherLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0d0d1f' }}>
        <p className="text-sm animate-pulse" style={{ color: 'rgba(255,255,255,0.4)' }}>Уншиж байна...</p>
      </div>
    );
  }
  if (!teacher)
    return <p className="p-8 text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Олдсонгүй</p>;

  const reviews = reviewsData?.reviews ?? [];
  const avgRating = reviews.length ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length : 0;
  const subscribed = enrolledData?.isEnrolled ?? false;
  const showPaywall = studentId && !enrollLoading && !subscribed;
  const communityMessages = communityData?.communityMessages ?? [];
  const chatMessages = chatData?.chatMessages ?? [];
  const subscribersList = subscribersData?.subscribers ?? [];

  const groups = (teacher.lessons ?? []).reduce(
    (acc: Record<string, any[]>, l: any) => {
      const key = l.label || 'Ерөнхий';
      if (!acc[key]) acc[key] = [];
      acc[key].push(l);
      return acc;
    },
    {},
  );

  const TABS = [{ id: 'lessons', label: 'Хичээлүүд' }] as const;

  async function handleSubscribe() {
    if (!studentId) return;
    if (subscribed) {
      await unenroll({ variables: { studentId, teacherId: id } });
      refetchEnrolled();
    } else {
      router.push(`/student/payment?teacherId=${id}`);
    }
  }

  async function sendCommunity() {
    if (!communityInput.trim() || !studentId) return;
    await addCommunityMessage({ variables: { teacherId: id, userId: studentId, text: communityInput.trim() } });
    setCommunityInput('');
    refetchCommunity();
  }

  async function handleSendChat() {
    if (!chatInput.trim() || !studentId) return;
    const text = chatInput.trim();
    setChatInput('');
    await sendChatMessage({ variables: { teacherId: id, studentId, content: text } });
    refetchChat();
  }

  async function submitReview() {
    if (!myRating || !myReview.trim() || !studentId) return;
    await addReview({ variables: { teacherId: id, studentId, rating: myRating, text: myReview.trim() } });
    setMyRating(0);
    setMyReview('');
    refetchReviews();
  }

  const palette = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444'];
  const userColors: Record<string, string> = {};
  communityMessages.forEach((m: any) => {
    if (!userColors[m.userId])
      userColors[m.userId] = palette[Object.keys(userColors).length % palette.length];
  });

  function formatTime(dateStr: string) {
    return new Date(dateStr).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' });
  }

  type Msg = { id: string; userId: string; userName: string; text: string; createdAt: string };

  function renderGroupMessages() {
    const els: React.ReactNode[] = [];
    let lastUserId = '';

    communityMessages.forEach((m: Msg) => {
      const isMe = m.userId === user?.id;
      const isFirst = lastUserId !== m.userId;
      lastUserId = m.userId;
      const isHovered = hoveredMsgId === m.id;

      els.push(
        <div key={m.id}
          className={`flex items-end gap-1.5 ${isMe ? 'flex-row-reverse' : 'flex-row'} ${isFirst ? 'mt-3' : 'mt-0.5'}`}
          onMouseEnter={() => setHoveredMsgId(m.id)}
          onMouseLeave={() => setHoveredMsgId(null)}>

          {!isMe && (
            <div className="w-6 h-6 flex-shrink-0 mb-0.5">
              {isFirst ? (
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ fontSize: 9, background: userColors[m.userId] || '#6C63FF' }}>
                  {m.userName?.[0]?.toUpperCase()}
                </div>
              ) : <div className="w-6 h-6" />}
            </div>
          )}

          <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`} style={{ maxWidth: '75%' }}>
            {!isMe && isFirst && (
              <span style={{ fontSize: 10, color: userColors[m.userId] || '#6C63FF', fontWeight: 600, marginBottom: 2, marginLeft: 2 }}>
                {m.userName}
              </span>
            )}
            <div className="flex items-end gap-1">
              <div className={`px-3 py-1.5 text-xs leading-relaxed ${isMe ? 'rounded-2xl rounded-br-sm' : 'rounded-2xl rounded-bl-sm'}`}
                style={{
                  background: isMe ? '#6C63FF' : '#1a1a2e',
                  color: isMe ? 'white' : '#f1f5f9',
                  boxShadow: isMe ? '0 2px 6px rgba(108,99,255,0.35)' : 'none',
                  border: isMe ? 'none' : '1px solid rgba(255,255,255,0.1)',
                }}>
                {m.text}
              </div>
              {isHovered && (
                <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.35)', whiteSpace: 'nowrap' }}>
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
    <div className="min-h-screen" style={{ background: '#0d0d1f' }}>
      {/* Back */}
      <div className="px-8 pt-5">
        <button onClick={() => router.back()} className="text-sm flex items-center gap-1 mb-4"
          style={{ color: 'rgba(255,255,255,0.5)' }}>
          ‹ Буцах
        </button>
      </div>

      {/* Header */}
      <div className="flex items-stretch" style={{ background: '#1a1a2e', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="flex items-start gap-4 px-8 py-5" style={{ width: '60%' }}>
          <div className="w-14 h-14 rounded-full flex-shrink-0 overflow-hidden flex items-center justify-center font-bold text-white text-lg"
            style={{ background: teacher.profileImage ? 'transparent' : teacher.color }}>
            {teacher.profileImage
              ? <img src={teacher.profileImage} alt={teacher.name} className="w-full h-full object-cover" />
              : getInitials(teacher.name)}
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight" style={{ color: '#ffffff' }}>{teacher.name}</h1>
            <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.55)' }}>{teacher.subject}</p>
            <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>{teacher.subscriberCount.toLocaleString()} захиалагч</p>
            <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>{teacher.bio}</p>
            {studentId && (
              <button onClick={handleSubscribe}
                className="mt-2 px-4 py-1.5 rounded-xl text-xs font-semibold transition-all"
                style={subscribed
                  ? { background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.12)' }
                  : { background: '#6C63FF', color: 'white', border: 'none' }
                }>
                {subscribed ? '✓ Захиалсан' : 'Захиалах'}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col" style={{ width: '40%', borderLeft: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-6 px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-center">
                <p className="text-3xl font-black" style={{ color: '#ffffff' }}>{avgRating.toFixed(1)}</p>
                <div className="flex gap-0.5 mt-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <span key={s} style={{ color: s <= Math.round(avgRating) ? '#FBBF24' : 'rgba(255,255,255,0.15)', fontSize: 12 }}>★</span>
                  ))}
                </div>
                <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{reviews.length} үнэлгээ</p>
              </div>
              <div className="flex flex-col gap-1" style={{ minWidth: 120 }}>
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = reviews.filter((r: any) => r.rating === star).length;
                  const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                  return (
                    <div key={star} className="flex items-center gap-1">
                      <span className="text-xs w-3" style={{ color: 'rgba(255,255,255,0.4)' }}>{star}</span>
                      <div className="flex-1 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: '#FBBF24' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {studentId && (
              <div className="flex items-center gap-2 ml-auto">
                <div className="flex flex-col gap-1">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button key={s} onClick={() => setMyRating(s)} className="text-base">
                        <span style={{ color: s <= myRating ? '#FBBF24' : 'rgba(255,255,255,0.15)' }}>★</span>
                      </button>
                    ))}
                  </div>
                  <input
                    value={myReview}
                    onChange={(e) => setMyReview(e.target.value)}
                    placeholder="Сэтгэгдэл бичих..."
                    className="px-3 py-1.5 rounded-xl text-xs outline-none review-input"
                    style={{ border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.06)', color: '#ffffff', width: 240 }}
                  />
                </div>
                <button onClick={submitReview} disabled={reviewLoading || !myRating || !myReview.trim()}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 flex-shrink-0"
                  style={{ background: '#6C63FF', color: 'white' }}>
                  {reviewLoading ? '...' : 'Илгээх'}
                </button>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2 px-6 py-4 overflow-y-auto" style={{ maxHeight: 130 }}>
            {reviews.length === 0 && (
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Үнэлгээ байхгүй байна.</p>
            )}
            {reviews.map((r: any) => (
              <div key={r.id} className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-white text-xs flex-shrink-0"
                  style={{ background: '#6C63FF' }}>
                  {r.studentName?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold" style={{ color: '#ffffff' }}>{r.studentName}</p>
                    <span style={{ color: '#FBBF24', fontSize: 10 }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    <p className="text-xs ml-auto" style={{ color: 'rgba(255,255,255,0.4)' }}>
                      {new Date(r.createdAt).toLocaleDateString('mn-MN')}
                    </p>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.55)' }}>{r.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Paywall */}
      {showPaywall && (
        <div style={{ margin: '32px auto', maxWidth: 480, padding: '0 24px' }}>
          <div style={{ background: '#1a1a2e', borderRadius: 20, padding: 32, border: '1px solid rgba(255,255,255,0.07)', textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(108,99,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 26 }}>
              🔒
            </div>
            <p style={{ fontWeight: 800, fontSize: 17, color: '#ffffff', margin: '0 0 8px' }}>
              Хичээлүүдэд нэвтрэхийн тулд захиалга хийнэ үү
            </p>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', margin: '0 0 24px', lineHeight: 1.6 }}>
              {teacher.name} багшийн бүх хичээл, нийгэмлэг болон AI чатад нэвтрэхийн тулд захиалга хийнэ үү.
            </p>
            <button onClick={() => router.push(`/student/payment?teacherId=${id}`)}
              style={{ width: '100%', padding: '13px', borderRadius: 14, border: 'none', cursor: 'pointer',
                background: 'linear-gradient(135deg,#6C63FF,#2D8CFF)', color: 'white', fontWeight: 700, fontSize: 15 }}>
              Захиалах →
            </button>
          </div>
        </div>
      )}

      {/* Tabs + Content */}
      {!showPaywall && (
        <>
          <div className="flex px-8" style={{ background: '#1a1a2e', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className="px-5 py-3.5 text-sm font-medium relative transition-colors"
                style={{ color: tab === t.id ? '#ffffff' : 'rgba(255,255,255,0.4)' }}>
                {t.label}
                {tab === t.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: '#6C63FF' }} />
                )}
              </button>
            ))}
          </div>

          <div className="p-8 flex gap-6">
            <div className="flex-1 flex flex-col gap-6">
              {Object.entries(groups).map(([label, lessons]) => (
                <LessonGroup key={label} label={label} lessons={lessons as any} teacherId={id} studentId={studentId} />
              ))}
              {Object.keys(groups).length === 0 && (
                <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Хичээл байхгүй байна.</p>
              )}
            </div>

            <div className="flex flex-col gap-4" style={{ width: 260, flexShrink: 0 }}>
              {streakDays > 0 && (
                <div className="rounded-2xl p-4" style={{ background: 'linear-gradient(135deg,#3c1478,#6C63FF)', color: 'white' }}>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">🔥</span>
                    <div>
                      <p className="text-xl font-black leading-none">{streakDays}</p>
                      <p className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>өдрийн streak</p>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.7)' }}>
                    {streakDays === 1 ? 'Хичээгээрэй!!!!' : streakDays < 7 ? `${streakDays} өдөр дараалж суралцлаа, Амжилт!!!` : `${streakDays} өдөр! Streak-аа хадгалаарай 💪`}
                  </p>
                </div>
              )}

              {subscribersList.length > 0 && (
                <div className="rounded-2xl p-4" style={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <p className="text-xs font-semibold mb-3 tracking-wide" style={{ color: 'rgba(255,255,255,0.4)' }}>ЗАХИАЛАГЧДИЙН ЯВЦ</p>
                  <div className="flex flex-col gap-3">
                    {subscribersList.map((s: any) => (
                      <div key={s.id} className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-white text-xs flex-shrink-0"
                          style={{ background: '#6C63FF' }}>
                          {s.name[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <p className="text-xs" style={{ color: '#ffffff' }}>{s.name}</p>
                            <p className="text-xs font-semibold" style={{ color: s.progress > 50 ? '#10B981' : '#EF4444' }}>{s.progress}%</p>
                          </div>
                          <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                            <div className="h-full rounded-full" style={{ width: `${s.progress}%`, background: '#10B981' }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ── Floating Chat ── */}
      {studentId && (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
          {chatOpen && (
            <div className="rounded-2xl shadow-2xl flex flex-col overflow-hidden"
              style={{ width: 340, height: 480, background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.07)' }}>

              {/* Header */}
              <div className="px-4 py-3 flex items-center gap-2 flex-shrink-0" style={{ background: '#0f0f1e' }}>
                <div className="relative">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-white text-xs flex-shrink-0"
                    style={{ background: teacher.color }}>
                    {getInitials(teacher.name)[0]}
                  </div>
                  {chatMode === 'group' && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
                      style={{ background: '#10B981', borderColor: '#0f0f1e' }} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{teacher.name}</p>
                  {chatMode === 'group' && (
                    <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)' }}>{communityMessages.length} мессеж</p>
                  )}
                </div>
                <button onClick={() => setChatOpen(false)} className="text-white/50 hover:text-white text-lg leading-none flex-shrink-0">×</button>
              </div>

              {/* Mode toggle */}
              <div className="flex gap-1 p-2 flex-shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.03)' }}>
                <button onClick={() => setChatMode('ai')}
                  className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={chatMode === 'ai'
                    ? { background: '#6C63FF', color: 'white' }
                    : { color: 'rgba(255,255,255,0.4)', background: 'transparent' }
                  }>
                  🤖 AI Chat
                </button>
                <button onClick={() => setChatMode('group')}
                  className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={chatMode === 'group'
                    ? { background: '#6C63FF', color: 'white' }
                    : { color: 'rgba(255,255,255,0.4)', background: 'transparent' }
                  }>
                  👥 Групп чат
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-3 py-3"
                style={{ background: '#0d0d1f', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}>

                {chatMode === 'ai' ? (
                  <>
                    {chatMessages.length === 0 && (
                      <div className="h-full flex flex-col items-center justify-center gap-2">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(108,99,255,0.15)' }}>
                          <span style={{ fontSize: 18 }}>🤖</span>
                        </div>
                        <p className="text-xs text-center" style={{ color: 'rgba(255,255,255,0.35)' }}>Асуулт асуугаарай...</p>
                      </div>
                    )}
                    {chatMessages.map((m: any) => (
                      <div key={m.id} className={`flex mb-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`px-3 py-2 rounded-2xl text-xs max-w-[80%] leading-relaxed ${m.role === 'user' ? 'rounded-br-sm' : 'rounded-bl-sm'}`}
                          style={{
                            background: m.role === 'user' ? '#6C63FF' : '#1a1a2e',
                            color: m.role === 'user' ? 'white' : '#f1f5f9',
                            boxShadow: m.role === 'user' ? '0 2px 6px rgba(108,99,255,0.35)' : 'none',
                            border: m.role !== 'user' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                          }}>
                          {m.content}
                        </div>
                      </div>
                    ))}
                    {chatLoading && (
                      <div className="flex justify-start mb-2">
                        <div className="px-3 py-2 rounded-2xl rounded-bl-sm text-xs animate-pulse"
                          style={{ color: 'rgba(255,255,255,0.4)', background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)' }}>
                          Бодож байна...
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {communityMessages.length === 0 && (
                      <div className="h-full flex flex-col items-center justify-center gap-2">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(108,99,255,0.15)' }}>
                          <svg width="18" height="18" fill="none" stroke="#6C63FF" strokeWidth="1.5" viewBox="0 0 24 24">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                          </svg>
                        </div>
                        <p className="text-xs text-center" style={{ color: 'rgba(255,255,255,0.35)' }}>Мессеж байхгүй байна</p>
                      </div>
                    )}
                    {renderGroupMessages()}
                  </>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input */}
              <div className="px-3 py-2.5 flex-shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.07)', background: '#1a1a2e' }}>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <input
                    value={chatMode === 'ai' ? chatInput : communityInput}
                    onChange={e => chatMode === 'ai' ? setChatInput(e.target.value) : setCommunityInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key !== 'Enter') return;
                      chatMode === 'ai' ? (!chatLoading && handleSendChat()) : sendCommunity();
                    }}
                    placeholder={chatMode === 'ai' ? 'Асуулт асуух...' : 'Мессеж бичих...'}
                    className="flex-1 bg-transparent text-xs outline-none chat-input"
                    style={{ color: '#ffffff' }} />
                  <button
                    onClick={chatMode === 'ai' ? handleSendChat : sendCommunity}
                    disabled={chatMode === 'ai' ? chatLoading : communityLoading}
                    className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
                    style={{
                      background: (chatMode === 'ai' ? chatInput : communityInput).trim() ? '#6C63FF' : 'rgba(255,255,255,0.1)',
                      color: (chatMode === 'ai' ? chatInput : communityInput).trim() ? 'white' : 'rgba(255,255,255,0.35)',
                      opacity: (chatMode === 'ai' ? chatLoading : communityLoading) ? 0.6 : 1,
                    }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}

          <button onClick={() => setChatOpen(o => !o)}
            className="w-14 h-14 rounded-full shadow-xl flex items-center justify-center text-xl transition-transform active:scale-95"
            style={{ background: '#6C63FF', color: 'white' }}>
            {chatOpen ? '×' : '💬'}
          </button>
        </div>
      )}

      <style>{`
        .review-input::placeholder { color: rgba(255,255,255,0.25) !important; }
        .chat-input::placeholder { color: rgba(255,255,255,0.25) !important; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
      `}</style>
    </div>
  );
}
