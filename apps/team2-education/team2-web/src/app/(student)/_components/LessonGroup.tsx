'use client';

import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { QUIZ_QUERY, QUIZ_ATTEMPTS_QUERY, SUBMIT_QUIZ_ATTEMPT_MUTATION, RECORD_WATCH_TIME_MUTATION } from '@/lib/graphql/operations';

interface Lesson {
  id: string;
  title: string;
  desc?: string;
  description?: string;
  type: 'video' | 'pdf' | 'word' | string;
  url?: string;
}

interface Props {
  label: string;
  lessons: Lesson[];
  teacherId: string;
  studentId?: string;
}

const TYPE_COLOR: Record<string, string> = {
  video: '#6366F1',
  pdf:   '#EF4444',
  word:  '#3B82F6',
};

export function LessonGroup({ label, lessons, teacherId, studentId }: Props) {
  const [quizOpen, setQuizOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const { data: quizData } = useQuery(QUIZ_QUERY, {
    variables: { teacherId, label },
    skip: !teacherId,
  });
  const quiz = quizData?.quiz;

  const { data: attemptsData, refetch: refetchAttempts } = useQuery(QUIZ_ATTEMPTS_QUERY, {
    variables: { quizId: quiz?.id ?? '', studentId: studentId ?? '' },
    skip: !quiz?.id || !studentId,
  });
  const attempts = attemptsData?.quizAttempts ?? [];
  const latestAttempt = attempts[attempts.length - 1];

  const [submitAttempt, { loading: submitting }] = useMutation(SUBMIT_QUIZ_ATTEMPT_MUTATION);

  async function handleSubmit() {
    if (!quiz || !studentId) return;
    const answersJson = JSON.stringify(answers);
    await submitAttempt({ variables: { quizId: quiz.id, studentId, answers: answersJson } });
    setSubmitted(true);
    await refetchAttempts();
  }

  const allAnswered = quiz ? quiz.questions.every((q: any) => answers[q.id]) : false;

  return (
    <div>
      {/* Group header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold" style={{ color: '#ffffff' }}>{label}</span>
          <span className="text-xs px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }}>
            {lessons.length} хичээл
          </span>
        </div>

        {quiz && studentId && (
          latestAttempt && latestAttempt.score >= 80 ? (
            <span className="text-xs font-semibold px-3 py-1.5 rounded-lg"
              style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>
              ✓ {latestAttempt.score}%
            </span>
          ) : (
            <div className="flex items-center gap-2">
              {latestAttempt && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg"
                  style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171' }}>
                  {latestAttempt.score}%
                </span>
              )}
              <button onClick={() => { setQuizOpen(true); setSubmitted(false); setAnswers({}); }}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                style={{ background: '#6C63FF', color: 'white' }}>
                {latestAttempt ? '🔄 Дахин өгөх' : '❓ Тест өгөх'}
              </button>
            </div>
          )
        )}
      </div>

      {/* Lesson list */}
      <div className="flex flex-col gap-2">
        {lessons.map(lesson => (
          <LessonRow key={lesson.id} lesson={lesson} teacherId={teacherId} studentId={studentId} />
        ))}
      </div>

      {/* Quiz modal */}
      {quizOpen && quiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backdropFilter: 'blur(6px)', backgroundColor: 'rgba(0,0,0,0.7)' }}>
          <div className="rounded-2xl shadow-2xl w-full max-w-xl flex flex-col"
            style={{ maxHeight: '85vh', background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.07)' }}>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 shrink-0"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <div>
                <p className="font-bold" style={{ color: '#ffffff' }}>{label} — Тест</p>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{quiz.questions.length} асуулт</p>
              </div>
              <button onClick={() => setQuizOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-xl transition-colors"
                style={{ color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.06)' }}>
                ×
              </button>
            </div>

            {/* Questions */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {submitted ? (
                <div className="text-center py-8">
                  {(() => {
                    const correct = quiz.questions.filter((q: any) => answers[q.id] === q.correctAnswer).length;
                    const score = Math.round((correct / quiz.questions.length) * 100);
                    return (
                      <>
                        <div className="text-5xl mb-4">{score >= 60 ? '🎉' : '📚'}</div>
                        <p className="text-2xl font-bold mb-1" style={{ color: '#ffffff' }}>{score}%</p>
                        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
                          {correct}/{quiz.questions.length} зөв хариулт
                        </p>
                        <p className="text-xs mt-2" style={{ color: 'rgba(255,255,255,0.4)' }}>
                          {score >= 60 ? 'Сайн байна! Явц шинэчлэгдлээ.' : 'Дахин сурч туршаарай.'}
                        </p>
                      </>
                    );
                  })()}
                </div>
              ) : (
                quiz.questions.map((q: any, i: number) => (
                  <div key={q.id}>
                    <p className="text-sm font-semibold mb-3" style={{ color: '#ffffff' }}>
                      {i + 1}. {q.question}
                    </p>
                    <div className="flex flex-col gap-2">
                      {q.options.map((opt: string) => (
                        <button key={opt} onClick={() => setAnswers(a => ({ ...a, [q.id]: opt }))}
                          className="text-left px-4 py-2.5 rounded-xl text-sm transition-all"
                          style={{
                            border: `1.5px solid ${answers[q.id] === opt ? '#6C63FF' : 'rgba(255,255,255,0.1)'}`,
                            background: answers[q.id] === opt ? 'rgba(108,99,255,0.2)' : 'rgba(255,255,255,0.04)',
                            color: '#ffffff',
                            fontWeight: answers[q.id] === opt ? 600 : 400,
                          }}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              {submitted ? (
                <button onClick={() => setQuizOpen(false)}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold"
                  style={{ background: '#6C63FF', color: 'white' }}>
                  Хаах
                </button>
              ) : (
                <button onClick={handleSubmit}
                  disabled={!allAnswered || submitting}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40"
                  style={{ background: '#6C63FF', color: 'white' }}>
                  {submitting ? 'Илгээж байна...' : `Илгээх (${Object.keys(answers).length}/${quiz.questions.length})`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const TYPE_ICON: Record<string, string> = {
  video: '▶', pdf: '📄', image: '🖼️', audio: '🎵',
  word: '📝', excel: '📊', powerpoint: '📊', file: '📁',
};

function getViewerUrl(lesson: Lesson): string {
  const url = lesson.url ?? '';
  const t = lesson.type;
  if (t === 'pdf' || t === 'word' || t === 'excel' || t === 'powerpoint') {
    return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
  }
  return url;
}

function LessonViewer({ lesson, studentId, onClose }: { lesson: Lesson; studentId?: string; onClose: () => void }) {
  const url = lesson.url ?? '';
  const t = lesson.type;
  const isVideo = t === 'video';
  const isAudio = t === 'audio';
  const isImage = t === 'image';

  const noteKey = `note_${studentId ?? 'guest'}_${lesson.id}`;
  const [note, setNote] = useState('');
  const [notesOpen, setNotesOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setNote(localStorage.getItem(noteKey) ?? '');
  }, [noteKey]);

  function saveNote() {
    localStorage.setItem(noteKey, note);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col"
      style={{ backgroundColor: 'rgba(0,0,0,0.92)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <p className="font-semibold text-sm truncate text-white">{lesson.title}</p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setNotesOpen(o => !o)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{ background: notesOpen ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.1)', color: 'white' }}>
            📝 Тэмдэглэл
          </button>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-xl transition-colors"
            style={{ color: 'rgba(255,255,255,0.5)' }}>
            ×
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Content */}
        <div className="flex-1 flex items-center justify-center overflow-hidden p-4">
          {isVideo && (
            <video src={url} controls autoPlay controlsList="nodownload"
              onContextMenu={e => e.preventDefault()}
              className="w-full max-h-full rounded-xl"
              style={{ maxWidth: 960, background: '#000' }} />
          )}
          {isAudio && (
            <div className="w-full max-w-lg flex flex-col items-center gap-6">
              <div className="w-24 h-24 rounded-full flex items-center justify-center text-4xl"
                style={{ background: 'rgba(255,255,255,0.1)' }}>🎵</div>
              <p className="text-white font-semibold">{lesson.title}</p>
              <audio src={url} controls autoPlay controlsList="nodownload"
                onContextMenu={e => e.preventDefault()} className="w-full" />
            </div>
          )}
          {isImage && (
            <img src={url} alt={lesson.title} draggable={false}
              onContextMenu={e => e.preventDefault()}
              className="max-w-full max-h-full rounded-xl object-contain"
              style={{ maxWidth: 960 }} />
          )}
          {!isVideo && !isAudio && !isImage && (
            <iframe src={getViewerUrl(lesson)} title={lesson.title}
              className="w-full rounded-xl bg-white"
              style={{ height: 'calc(100vh - 120px)', border: 'none', maxWidth: notesOpen ? 720 : 960 }} />
          )}
        </div>

        {/* Notes panel */}
        {notesOpen && (
          <div className="w-80 shrink-0 flex flex-col"
            style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)' }}>
            <div className="px-4 py-3 shrink-0 flex items-center justify-between"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <p className="text-sm font-semibold text-white">📝 Тэмдэглэл</p>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Автоматаар хадгалагдахгүй</p>
            </div>
            <textarea
              value={note}
              onChange={e => { setNote(e.target.value); setSaved(false); }}
              placeholder="Энд тэмдэглэлээ бичнэ үү..."
              className="flex-1 w-full p-4 text-sm resize-none outline-none"
              style={{ background: 'transparent', color: 'white', caretColor: 'white' }}
            />
            <div className="px-4 py-3 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <button onClick={saveNote}
                className="w-full py-2 rounded-lg text-sm font-semibold transition-colors"
                style={{ background: saved ? '#10B981' : '#6C63FF', color: 'white' }}>
                {saved ? '✓ Хадгалагдлаа' : 'Хадгалах'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LessonRow({ lesson, teacherId, studentId }: { lesson: Lesson; teacherId: string; studentId?: string }) {
  const [open, setOpen] = useState(false);
  const openedAt = useRef<number | null>(null);
  const tc = TYPE_COLOR[lesson.type] || '#6C63FF';
  const icon = TYPE_ICON[lesson.type] ?? '📁';

  const [recordWatchTime] = useMutation(RECORD_WATCH_TIME_MUTATION);

  function handleOpen() {
    openedAt.current = Date.now();
    if (studentId) {
      localStorage.setItem(
        `last_lesson_${studentId}`,
        JSON.stringify({ lessonId: lesson.id, lessonTitle: lesson.title, lessonType: lesson.type, teacherId, timestamp: Date.now() })
      );
    }
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
    if (openedAt.current && studentId && teacherId) {
      const secs = Math.round((Date.now() - openedAt.current) / 1000);
      if (secs > 0) {
        recordWatchTime({ variables: { lessonId: lesson.id, teacherId, studentId, watchedSeconds: secs } });
      }
    }
    openedAt.current = null;
  }

  return (
    <>
      <div className="flex items-center gap-3 p-3 rounded-xl"
        style={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-sm"
          style={{ background: `${tc}22` }}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate" style={{ color: '#ffffff' }}>
            {lesson.title}
          </p>
          <p className="text-xs mt-0.5 truncate" style={{ color: 'rgba(255,255,255,0.4)' }}>
            {lesson.desc ?? lesson.description}
          </p>
        </div>
        {lesson.url && (
          <button onClick={handleOpen}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0"
            style={{ background: '#6C63FF', color: 'white' }}>
            ▶ Үзэх
          </button>
        )}
      </div>
      {open && <LessonViewer lesson={lesson} studentId={studentId} onClose={handleClose} />}
    </>
  );
}
