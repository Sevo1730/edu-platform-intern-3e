'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Pause, Square } from 'lucide-react';

import { useLang } from '../context/LangProvider';
import { usePermission } from '../context/PermissionProvider';
import { useAudioCapture } from '../context/AudioCaptureProvider';
import { useMeeting } from '../context/MeetingProvider';
import { SummaryCard } from './SummaryCard';
import { MeetingNotes } from './MeetingNotes';

interface Meeting {
  id: string;
  title: string;
  badge: 'Today' | 'Tomorrow' | 'Upcoming';
  time: string;
  dur: string;
  room: string;
  startDate: string;
  endDate: string;
}

interface RecordingItem {
  id: string;
  audio_url: string;
  duration: number;
  status: string;
  createdAt?: string;
  booking?: {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
    room?: { name: string | null } | null;
  } | null;
}

type RecordState = 'idle' | 'recording' | 'paused' | 'done';
type Tab = 'record' | 'recorded';

const fmtTime = (s: number): string =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

const fmtDate = (dateString: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(
    new Date(dateString),
  );

const fmtDuration = (minutes: number) =>
  minutes >= 60
    ? `${Math.floor(minutes / 60)}h ${minutes % 60}m`
    : `${minutes} min`;

function Waveform({ active }: { active: boolean }) {
  return (
    <div className="waveform">
      {Array.from({ length: 24 }).map((_, i) => (
        <div key={i} className={`wavebar ${active ? 'active' : ''}`} />
      ))}
    </div>
  );
}

interface BtnProps {
  color: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}

function Btn({ color, onClick, disabled, children }: BtnProps) {
  const palette: Record<string, string> = {
    '#6366f1':
      'text-[#6366f1] border-[#6366f155] bg-[#6366f122] hover:bg-[#6366f1] hover:text-white',
    '#f59e0b':
      'text-[#f59e0b] border-[#f59e0b55] bg-[#f59e0b22] hover:bg-[#f59e0b] hover:text-white',
    '#ef4444':
      'text-[#ef4444] border-[#ef444455] bg-[#ef444422] hover:bg-[#ef4444] hover:text-white',
    '#22c55e':
      'text-[#22c55e] border-[#22c55e55] bg-[#22c55e22] hover:bg-[#22c55e] hover:text-white',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`voice-btn ${palette[color] ?? ''} disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {children}
    </button>
  );
}

function RecordingPanel({
  meeting,
  onClose,
}: {
  meeting: Meeting;
  onClose: () => void;
}) {
  const [state, setState] = useState<RecordState>('idle');
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { lang } = useLang();
  const { micPermission, requestMicPermission } = usePermission();
  const { startCapture, stopCapture, pauseCapture, resumeCapture } =
    useAudioCapture();
  const {
    transcript,
    summary,
    isTranscribing,
    isAnalyzing,
    transcriptionError,
    analysisError,
    triggerAnalysis,
    reset,
  } = useMeeting();

  useEffect(() => {
    if (state === 'recording') {
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state]);

  const handleStart = async () => {
    if (micPermission !== 'granted') {
      await requestMicPermission();
      return;
    }
    reset();
    setElapsed(0);
    await startCapture(meeting.id);
    setState('recording');
  };

  const handlePause = () => {
    pauseCapture();
    setState('paused');
  };

  const handleResume = () => {
    resumeCapture();
    setState('recording');
  };

  const handleStop = () => {
    stopCapture();
    setState('done');
  };

  return (
    <div className="recording-panel animate-fade-up">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-[11px] text-slate-500 uppercase tracking-[0.1em] mb-1">
            {lang === 'MN' ? 'Хурал' : 'Selected Meeting'}
          </div>
          <div className="text-[18px] font-extrabold text-slate-100">
            {meeting.title}
          </div>
          <div className="text-[13px] text-slate-500 mt-1">
            🕐 {meeting.time} · {meeting.dur} · 📍 {meeting.room}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="bg-transparent border-0 text-slate-500 text-[20px] leading-none cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="recording-panel-wave">
        <Waveform active={state === 'recording'} />
        <div className="text-[28px] font-extrabold tracking-[0.05em] tabular-nums text-slate-100">
          {fmtTime(elapsed)}
        </div>
        <div className="text-[12px] text-slate-500">
          {state === 'idle' && (lang === 'MN' ? 'Эхлэхэд бэлэн' : 'Press Record to begin')}
          {state === 'recording' && (
            <span className="text-[#22c55e]">
              ● {lang === 'MN' ? 'Бичиж байна...' : 'Recording in progress...'}
            </span>
          )}
          {state === 'paused' && (
            <span className="text-[#f59e0b] flex items-center gap-1">
              <Pause size={12} fill="#f59e0b" />
              {lang === 'MN' ? 'Түр зогсоосон' : 'Paused'}
            </span>
          )}
          {state === 'done' && (
            <span className="text-[#6366f1]">
              {isTranscribing
                ? lang === 'MN'
                  ? '⏳ Бичвэр хийгдэж байна…'
                  : '⏳ Transcribing…'
                : transcript
                  ? lang === 'MN'
                    ? '✓ Бичвэр бэлэн'
                    : '✓ Transcript ready'
                  : lang === 'MN'
                    ? '✓ Бичлэг хадгалагдлаа'
                    : '✓ Recording saved'}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {state === 'idle' && (
          <Btn color="#6366f1" onClick={handleStart}>
            ⏺ {lang === 'MN' ? 'Эхлэх' : 'Start Recording'}
          </Btn>
        )}
        {state === 'recording' && (
          <>
            <Btn color="#f59e0b" onClick={handlePause}>
              <Pause size={16} fill="#f59e0b" />
            </Btn>
            <Btn color="#ef4444" onClick={handleStop}>
              <Square size={12} fill="#ef4444" />{' '}
              {lang === 'MN' ? 'Зогсоох & Хадгалах' : 'Stop & Save'}
            </Btn>
          </>
        )}
        {state === 'paused' && (
          <>
            <Btn color="#6366f1" onClick={handleResume}>
              ▶ {lang === 'MN' ? 'Үргэлжлүүлэх' : 'Resume'}
            </Btn>
            <Btn color="#ef4444" onClick={handleStop}>
              <Square size={12} fill="#ef4444" />{' '}
              {lang === 'MN' ? 'Зогсоох & Хадгалах' : 'Stop & Save'}
            </Btn>
          </>
        )}
        {state === 'done' && (
          <Btn color="#22c55e" onClick={onClose}>
            ✓ {lang === 'MN' ? 'Дууссан' : 'Done'}
          </Btn>
        )}
      </div>

      {(transcript || isTranscribing || transcriptionError) && (
        <div className="mt-4 space-y-3">
          {isTranscribing && (
            <div className="text-[12px] text-slate-500">
              {lang === 'MN' ? 'Бичвэр хийгдэж байна…' : 'Transcribing…'}
            </div>
          )}
          {transcriptionError && (
            <div className="text-[12px] text-red-400">
              {lang === 'MN' ? 'Бичвэр алдаа:' : 'Transcription error:'}{' '}
              {transcriptionError}
            </div>
          )}
          {transcript && (
            <div className="rounded-md bg-[#0f172a] p-3 text-[12px] text-slate-300 max-h-40 overflow-y-auto whitespace-pre-line">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">
                {lang === 'MN' ? 'Бичвэр' : 'Transcript'}
              </div>
              {transcript}
            </div>
          )}

          {/* Optional AI summary button — user chooses when to call /api/analyze */}
          {transcript && !summary && (
            <button
              type="button"
              onClick={triggerAnalysis}
              disabled={isAnalyzing}
              className="text-[12px] text-[#6366f1] border border-[#6366f155] bg-[#6366f122] hover:bg-[#6366f1] hover:text-white rounded-[8px] px-3 py-1.5 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing
                ? lang === 'MN'
                  ? '⏳ Шинжилгээ хийгдэж байна…'
                  : '⏳ Analyzing…'
                : lang === 'MN'
                  ? '✦ AI шинжилгээ авах'
                  : '✦ Get AI summary'}
            </button>
          )}

          {analysisError && (
            <div className="text-[12px] text-red-400">
              {lang === 'MN' ? 'Шинжилгээ алдаа:' : 'Analysis error:'}{' '}
              {analysisError}
            </div>
          )}

          {summary && <SummaryCard summary={summary} lang={lang} />}
        </div>
      )}
    </div>
  );
}

function RecordingCard({
  recording,
  lang,
}: {
  recording: RecordingItem;
  lang: string;
}) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [loadingUrl, setLoadingUrl] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  if (!recording.booking) return null;

  const durationMinutes = Math.max(1, Math.round(recording.duration / 60));

  // [API] POST /api/recordings/signed-url — exchange stored path for a playable URL
  const loadSignedUrl = async () => {
    if (signedUrl || loadingUrl) return;
    setLoadingUrl(true);
    setUrlError(null);
    try {
      const res = await fetch('/api/recordings/signed-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioUrl: recording.audio_url }),
      });

      // [API] Receive { signedUrl } or { error }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.signedUrl) {
        throw new Error(data?.error ?? 'Failed to load audio');
      }
      setSignedUrl(data.signedUrl);
    } catch (e) {
      setUrlError(e instanceof Error ? e.message : 'Failed to load audio');
    } finally {
      setLoadingUrl(false);
    }
  };

  return (
    <div
      className="recorded-card animate-fade-up animate-fade-up-delay-07 rounded-[16px] border border-[#1e293b] bg-[#0f172a] p-5 flex flex-col gap-2"
      onClick={() => setOpen((o) => !o)}
    >
      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
          <div className="flex items-center gap-4">
            <div className="recorded-avatar">🎙</div>
            <div>
              <div className="text-[15px] font-semibold text-slate-100">
                {recording.booking.title}
              </div>
              <div className="text-[12px] text-slate-500 mt-1">
                {fmtDate(recording.booking.startDate)} ·{' '}
                {fmtDuration(durationMinutes)} ·{' '}
                {recording.booking.room?.name ?? '-'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="recorded-badge">{recording.status}</span>
          </div>
        </div>

        <div className="mt-3" onClick={(e) => e.stopPropagation()}>
          {signedUrl ? (
            <audio controls src={signedUrl} className="w-full mt-1" />
          ) : (
            <button
              type="button"
              onClick={loadSignedUrl}
              disabled={loadingUrl}
              className="text-[12px] text-[#6366f1] border border-[#6366f155] bg-[#6366f122] hover:bg-[#6366f1] hover:text-white rounded-[8px] px-3 py-1.5 transition disabled:opacity-50 cursor-pointer"
            >
              {loadingUrl
                ? lang === 'MN'
                  ? 'Ачаалж байна…'
                  : 'Loading…'
                : lang === 'MN'
                  ? '▶ Бичлэг тоглуулах'
                  : '▶ Play Recording'}
            </button>
          )}
          {urlError && (
            <p className="mt-1 text-[11px] text-red-400">{urlError}</p>
          )}
        </div>
      </div>

      {open && (
        <div className="mt-4" onClick={(e) => e.stopPropagation()}>
          <MeetingNotes bookingId={recording.booking.id} />
        </div>
      )}
    </div>
  );
}

function RecordedList({
  recordings,
  loading,
  lang,
}: {
  recordings: RecordingItem[];
  loading: boolean;
  lang: string;
}) {
  if (loading) {
    return (
      <div className="rounded-[12px] border border-[#334155] bg-[#0f172a] p-6 text-slate-500">
        {lang === 'MN' ? 'Бичлэгүүд ачаалж байна…' : 'Loading recordings…'}
      </div>
    );
  }

  if (recordings.length === 0) {
    return (
      <div className="rounded-[12px] border border-[#334155] bg-[#0f172a] p-8 text-center">
        <div className="text-[32px] opacity-30">🎙</div>
        <div className="mt-3 text-[15px] font-semibold text-slate-100">
          {lang === 'MN'
            ? 'Хадгалсан бичлэг байхгүй байна.'
            : 'No recordings found.'}
        </div>
        <p className="mt-2 text-[13px] text-slate-500">
          {lang === 'MN'
            ? 'Хурлыг бичиж эхлэхийн тулд уулзалт захиална уу.'
            : 'Book a meeting and record it to see it here.'}
        </p>
        <Link
          href="/admin/bookings"
          className="inline-flex mt-4 rounded-[9px] border border-[#6366f1] bg-[#6366f122] px-4 py-2 text-[13px] font-semibold text-[#6366f1] hover:bg-[#6366f1] hover:text-white transition"
        >
          {lang === 'MN' ? 'Уулзалт захиалах' : 'Book a Meeting'}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {recordings.map((recording) => (
        <RecordingCard key={recording.id} recording={recording} lang={lang} />
      ))}
    </div>
  );
}

export default function VoiceNotes() {
  const [tab, setTab] = useState<Tab>('record');
  const [selected, setSelected] = useState<Meeting | null>(null);
  const [bookings, setBookings] = useState<Meeting[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [recordings, setRecordings] = useState<RecordingItem[]>([]);
  const [recordingsLoading, setRecordingsLoading] = useState(true);
  const { lang } = useLang();

  const handleTabChange = (t: Tab) => {
    setTab(t);
    setSelected(null);
  };

  useEffect(() => {
    let cancelled = false;

    // [API] GET /api/bookings — fetch upcoming bookings
    const fetchBookings = async () => {
      setBookingsLoading(true);
      setBookingsError(null);
      try {
        const res = await fetch('/api/bookings', { cache: 'no-store' });
        // [API] Receive bookings array (or { bookings: [...] })
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const detail = data?.error ?? data?.detail ?? 'Unknown';
          throw new Error(`Failed to load bookings: ${detail}`);
        }
        const arr = Array.isArray(data) ? data : (data.bookings ?? []);
        if (!Array.isArray(arr)) throw new Error('Invalid bookings response');

        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);

        const upcoming: Meeting[] = arr
          .filter((b: any) => new Date(b.endDate) >= today)
          .map((b: any) => {
            const start = new Date(b.startDate);
            const end = new Date(b.endDate);
            const durationMinutes = Math.round(
              (end.getTime() - start.getTime()) / 60000,
            );
            const badge: Meeting['badge'] =
              start.toDateString() === today.toDateString()
                ? 'Today'
                : start.toDateString() === tomorrow.toDateString()
                  ? 'Tomorrow'
                  : 'Upcoming';
            return {
              id: b.id,
              title: b.title,
              badge,
              time: `${new Intl.DateTimeFormat('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              }).format(start)} - ${new Intl.DateTimeFormat('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              }).format(end)}`,
              dur: fmtDuration(durationMinutes),
              room: b.room?.name ?? b.room ?? 'Unknown',
              startDate: b.startDate,
              endDate: b.endDate,
            };
          });

        if (!cancelled) setBookings(upcoming);
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setBookings([]);
          setBookingsError(
            error instanceof Error ? error.message : 'Failed to load bookings',
          );
        }
      } finally {
        if (!cancelled) setBookingsLoading(false);
      }
    };

    // [API] GET /api/recordings — fetch user's saved recordings
    const fetchRecordings = async () => {
      setRecordingsLoading(true);
      try {
        const res = await fetch('/api/recordings', { cache: 'no-store' });
        // [API] Receive { recordings: [...] }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error ?? 'Failed to load recordings');
        if (!cancelled) setRecordings(data.recordings ?? []);
      } catch {
        if (!cancelled) setRecordings([]);
      } finally {
        if (!cancelled) setRecordingsLoading(false);
      }
    };

    fetchBookings();
    fetchRecordings();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen font-sans text-[#f1f5f9] px-[48px] py-[40px] box-border">
      <div className="mb-8 animate-fade-up animate-fade-up-delay-05">
        <h1 className="m-0 text-[32px] font-extrabold tracking-[-0.02em] text-slate-100">
          {lang === 'MN' ? 'Аудио бичвэр' : 'Audio Records'}
        </h1>
        <p className="mt-1 text-[14px] text-slate-500">
          {lang === 'MN'
            ? 'Хурал уулзалтаа бичиж аваад хиймэл оюуны хээнцэр шинжилгээ гаргаж аваарай'
            : 'Record meetings and generate AI-powered insights.'}
        </p>
      </div>

      <div className="inline-flex rounded-[12px] bg-[#1e293b] p-1 mb-9 animate-fade-up animate-fade-up-delay-05">
        {(['record', 'recorded'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => handleTabChange(t)}
            className={`rounded-[9px] border-0 px-[22px] py-2 text-[13px] font-semibold transition-all duration-200 ease-in-out ${
              tab === t
                ? 'bg-[#6366f1] text-white'
                : 'text-slate-500 hover:text-slate-100'
            }`}
          >
            {t === 'record'
              ? lang === 'MN'
                ? 'Бичвэр хөтлөх'
                : 'Record Meeting'
              : lang === 'MN'
                ? 'Хадгалагдсан дуу бичвэр'
                : 'Recorded Meetings'}
          </button>
        ))}
      </div>

      {tab === 'record' && (
        <div className="animate-fade-up animate-fade-up-delay-07">
          <div className="mb-5">
            <h2 className="m-0 text-[17px] font-extrabold text-slate-100">
              {lang === 'MN' ? 'Хурал/Уулзалт тэмдэглэх' : 'Record a Meeting'}
            </h2>
            <p className="mt-1 text-[13px] text-slate-500">
              {lang === 'MN'
                ? 'Товлогдсон уулзалтуудаас сонгон бичих:'
                : 'Select an upcoming meeting to record:'}
            </p>
          </div>

          <div className="grid gap-3.5 grid-cols-[repeat(auto-fill,minmax(270px,1fr))] mb-6">
            {bookingsLoading ? (
              <div className="rounded-[16px] border border-[#1e293b] bg-[#0f172a] p-6 text-slate-500">
                {lang === 'MN' ? 'Уулзалт ачаалж байна…' : 'Loading meetings…'}
              </div>
            ) : bookingsError ? (
              <div className="rounded-[16px] border border-[#87240c] bg-[#3b0f0f] p-8 text-center text-red-200">
                <div className="text-[36px] opacity-60">⚠️</div>
                <div className="mt-3 text-[15px] font-semibold text-white">
                  {lang === 'MN'
                    ? 'Уулзалт ачаалж чадсангүй.'
                    : 'Unable to load meetings.'}
                </div>
                <p className="mt-2 text-[13px] text-red-200">{bookingsError}</p>
              </div>
            ) : bookings.length === 0 ? (
              <div className="rounded-[16px] border border-[#1e293b] bg-[#0f172a] p-8 text-center">
                <div className="text-[36px] opacity-30">📅</div>
                <div className="mt-3 text-[15px] font-semibold text-slate-100">
                  {lang === 'MN'
                    ? 'Уулзалт захиалсангүй байна.'
                    : 'No meetings booked yet.'}
                </div>
                <p className="mt-2 text-[13px] text-slate-500">
                  {lang === 'MN'
                    ? 'Бичлэг авахын тулд уулзалт захиалаарай.'
                    : 'Book a meeting to start recording.'}
                </p>
                <Link
                  href="/admin/bookings"
                  className="inline-flex mt-4 rounded-[9px] border border-[#6366f1] bg-[#6366f122] px-4 py-2 text-[13px] font-semibold text-[#6366f1] hover:bg-[#6366f1] hover:text-white transition"
                >
                  {lang === 'MN' ? 'Уулзалт захиалах' : 'Book a Meeting'}
                </Link>
              </div>
            ) : (
              bookings.map((m, i) => {
                const isSelected = selected?.id === m.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => setSelected(m)}
                    className={`meeting-card border cursor-pointer ${
                      isSelected
                        ? 'meeting-card-selected border-[#6366f1]'
                        : 'border-[#1e293b] hover:border-[#6366f155]'
                    } ${
                      i % 2 === 0
                        ? 'animate-fade-up'
                        : 'animate-fade-up animate-fade-up-delay-05'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[15px] font-extrabold text-slate-100 leading-6 max-w-[70%]">
                        {m.title}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-[3px] text-[10px] font-extrabold tracking-[0.06em] whitespace-nowrap ${
                          m.badge === 'Today'
                            ? 'meeting-badge-today'
                            : 'meeting-badge-tomorrow'
                        }`}
                      >
                        {m.badge}
                      </span>
                    </div>
                    <div className="text-[12px] text-slate-500 flex flex-col gap-1">
                      <span>
                        🕐 {m.time} · {m.dur}
                      </span>
                      <span>📍 {m.room}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {selected ? (
            <RecordingPanel meeting={selected} onClose={() => setSelected(null)} />
          ) : (
            <div className="recording-placeholder animate-fade-up animate-fade-up-delay-07">
              <div className="text-[36px] opacity-30">🎙</div>
              <p className="m-0 text-[14px] text-slate-500">
                {lang === 'MN'
                  ? 'Дээр үзүүлсэн урьдчилан товлогдсон хурлаас сонгон бичвэр хөтлөнө үү'
                  : 'Select an upcoming meeting above to start recording'}
              </p>
            </div>
          )}
        </div>
      )}

      {tab === 'recorded' && (
        <div className="animate-fade-up animate-fade-up-delay-07">
          <div className="mb-5">
            <h2 className="m-0 text-[17px] font-extrabold text-slate-100">
              {lang === 'MN' ? 'Хадгалагдсан дуу бичвэр' : 'Recorded Meetings'}
            </h2>
            <p className="mt-1 text-[13px] text-slate-500">
              {lang === 'MN'
                ? 'Хадгалагдсан бичвэр ба хиймэл оюуны шижилгээ дүгнэлтүүдийг үзээрэй.'
                : 'Review past recordings and AI-generated insights.'}
            </p>
          </div>
          <RecordedList
            recordings={recordings}
            loading={recordingsLoading}
            lang={lang}
          />
        </div>
      )}
    </div>
  );
}
