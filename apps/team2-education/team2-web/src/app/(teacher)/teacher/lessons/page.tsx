'use client';

import { useRef, useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';
import {
  AddLessonDocument,
  GetLessonsDocument,
} from '@/lib/graphql/__generated__/graphql';
import { useUploadThing } from '@/lib/uploadthing';
import { useUser } from '@clerk/nextjs';
import {
  TEACHER_QUIZZES_QUERY,
  GENERATE_QUIZ_MUTATION,
  UPDATE_QUIZ_QUESTION_MUTATION,
} from '@/lib/graphql/operations';

const DELETE_LESSON = gql`
  mutation DeleteLesson($id: ID!) {
    deleteLesson(id: $id)
  }
`;

const UPDATE_LESSON = gql`
  mutation UpdateLesson($id: ID!, $title: String!, $description: String!, $label: String!) {
    updateLesson(id: $id, title: $title, description: $description, label: $label) {
      id title description label
    }
  }
`;

const TYPE_ICON: Record<string, string> = {
  video: '🎬',
  pdf: '📄',
  word: '📝',
  excel: '📊',
  powerpoint: '📊',
  image: '🖼️',
  file: '📁',
};

const ALL_FILES =
  'video/*,application/pdf,image/*,' +
  '.doc,.docx,.xls,.xlsx,.ppt,.pptx,' +
  'application/msword,' +
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document,' +
  'application/vnd.ms-excel,' +
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,' +
  'application/vnd.ms-powerpoint,' +
  'application/vnd.openxmlformats-officedocument.presentationml.presentation';

function getFileType(file: File): string {
  const mime = file.type;
  const name = file.name.toLowerCase();
  if (mime.startsWith('video/')) return 'video';
  if (mime === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
  if (mime.startsWith('image/')) return 'image';
  if (
    name.endsWith('.xls') ||
    name.endsWith('.xlsx') ||
    mime.includes('excel') ||
    mime.includes('spreadsheet')
  )
    return 'excel';
  if (
    name.endsWith('.ppt') ||
    name.endsWith('.pptx') ||
    mime.includes('powerpoint') ||
    mime.includes('presentation')
  )
    return 'powerpoint';
  if (
    name.endsWith('.doc') ||
    name.endsWith('.docx') ||
    mime.includes('word') ||
    mime.includes('document')
  )
    return 'word';
  return 'file';
}

const modalOverlay: React.CSSProperties = {
  position: 'fixed', inset: 0, zIndex: 50,
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
  backdropFilter: 'blur(6px)',
  backgroundColor: 'rgba(0,0,0,0.65)',
};

const modalBox: React.CSSProperties = {
  background: 'var(--c-surface)',
  borderRadius: 20,
  boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
  width: '100%',
  maxWidth: 520,
  border: '1px solid var(--c-border)',
};

const modalHeader: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '18px 24px',
  borderBottom: '1px solid var(--c-border)',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: 12,
  border: '1px solid var(--c-border-strong)',
  background: 'var(--c-input)',
  color: 'var(--c-text)',
  fontSize: 13,
  outline: 'none',
  fontFamily: "'Nunito Sans', system-ui, sans-serif",
  boxSizing: 'border-box',
};

export default function TeacherLessonsPage() {
  const { user } = useUser();
  const teacherId = user?.id ?? '';
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [form, setForm] = useState({ title: '', desc: '', label: '' });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [quizContexts, setQuizContexts] = useState<Record<string, string>>({});
  const [generatingLabel, setGeneratingLabel] = useState<string | null>(null);
  const [editingQuiz, setEditingQuiz] = useState<any | null>(null);
  const [editQuestions, setEditQuestions] = useState<any[]>([]);
  const [savingQuestion, setSavingQuestion] = useState<string | null>(null);
  const [generateDialogLabel, setGenerateDialogLabel] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [editLesson, setEditLesson] = useState<{ id: string; title: string; desc: string; label: string } | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  const { data, refetch } = useQuery(GetLessonsDocument, {
    variables: { teacherId },
    skip: !teacherId,
  });
  const { data: quizzesData, refetch: refetchQuizzes } = useQuery(
    TEACHER_QUIZZES_QUERY,
    { variables: { teacherId }, skip: !teacherId },
  );

  const [addLesson] = useMutation(AddLessonDocument);
  const [deleteLesson] = useMutation(DELETE_LESSON);
  const [updateLesson] = useMutation(UPDATE_LESSON);
  const [generateQuiz] = useMutation(GENERATE_QUIZ_MUTATION);
  const [updateQuizQuestion] = useMutation(UPDATE_QUIZ_QUESTION_MUTATION);

  const uploadedUrlRef = useRef<string | null>(null);
  const { startUpload } = useUploadThing('lessonFile', {
    onClientUploadComplete: (res) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const u = res?.[0] as any;
      uploadedUrlRef.current = u?.ufsUrl ?? u?.url ?? u?.appUrl ?? null;
    },
    onUploadError: (error) => {
      setSaveError(error.message ?? 'Файл хуулахад алдаа гарлаа');
      setUploading(false);
    },
  });

  const lessons = data?.lessons ?? [];
  const existingQuizzes: Record<string, any> = {};
  for (const q of quizzesData?.quizzes ?? []) {
    existingQuizzes[q.label] = q;
  }

  const groups = lessons.reduce((acc: Record<string, typeof lessons>, l) => {
    const key = l.label || 'Ерөнхий';
    if (!acc[key]) acc[key] = [];
    acc[key].push(l);
    return acc;
  }, {});

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  async function handleBatchDelete() {
    const selectedLessons = lessons.filter((l) => selected.has(l.id));
    await Promise.all([
      ...[...selected].map((id) => deleteLesson({ variables: { id } })),
      ...selectedLessons.map((l) =>
        fetch('/api/uploadthing/delete', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: l.url }),
        }),
      ),
    ]);
    setSelected(new Set());
    await refetch();
  }

  function resetModal() {
    setForm({ title: '', desc: '', label: '' });
    setFile(null);
    setUploading(false);
    setSaveError('');
    setShowModal(false);
  }

  async function save() {
    if (!form.title || !file || !teacherId) return;
    setUploading(true);
    setSaveError('');
    uploadedUrlRef.current = null;
    try {
      const res = await startUpload([file]);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const u = res?.[0] as any;
      const fileUrl: string | undefined =
        uploadedUrlRef.current ?? u?.ufsUrl ?? u?.url ?? u?.appUrl;
      if (!fileUrl) throw new Error('Файл хуулахад алдаа гарлаа');
      await addLesson({
        variables: {
          teacherId,
          title: form.title,
          description: form.desc,
          type: getFileType(file),
          label: form.label,
          url: fileUrl,
        },
      });
      await refetch();
      resetModal();
    } catch (e: unknown) {
      setSaveError(e instanceof Error ? e.message : 'Алдаа гарлаа');
      setUploading(false);
    }
  }

  async function handleEditSave() {
    if (!editLesson) return;
    setEditSaving(true);
    try {
      await updateLesson({ variables: { id: editLesson.id, title: editLesson.title, description: editLesson.desc, label: editLesson.label } });
      await refetch();
      setEditLesson(null);
    } finally {
      setEditSaving(false);
    }
  }

  function openEditQuiz(quiz: any) {
    setEditingQuiz(quiz);
    setEditQuestions(
      quiz.questions.map((q: any) => ({ ...q, options: [...q.options] })),
    );
  }

  async function saveQuestion(idx: number) {
    const q = editQuestions[idx];
    setSavingQuestion(q.id);
    try {
      await updateQuizQuestion({
        variables: {
          id: q.id,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
        },
      });
    } finally {
      setSavingQuestion(null);
    }
  }

  function updateQ(idx: number, field: string, value: string) {
    setEditQuestions((qs) =>
      qs.map((q, i) => (i === idx ? { ...q, [field]: value } : q)),
    );
  }

  function updateOption(qIdx: number, optIdx: number, value: string) {
    setEditQuestions((qs) =>
      qs.map((q, i) => {
        if (i !== qIdx) return q;
        const opts = [...q.options];
        opts[optIdx] = value;
        return { ...q, options: opts };
      }),
    );
  }

  async function handleGenerateQuiz(label: string) {
    const context =
      quizContexts[label]?.trim() ||
      existingQuizzes[label]?.title?.replace(` - Quiz`, '') ||
      label;
    if (!teacherId) return;
    setGeneratingLabel(label);
    try {
      await generateQuiz({ variables: { teacherId, label, context } });
      await refetchQuizzes();
      setGenerateDialogLabel(null);
    } finally {
      setGeneratingLabel(null);
    }
  }

  return (
    <div style={{ padding: 32, fontFamily: "'Nunito Sans', system-ui, sans-serif", color: 'var(--c-text)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--c-text)', margin: '0 0 4px' }}>Миний хичээлүүд</h1>
          <p style={{ fontSize: 13, color: 'var(--c-text-dim)', margin: 0 }}>{lessons.length} хичээл</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {selected.size > 0 && (
            <button
              onClick={handleBatchDelete}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 12, fontWeight: 600, fontSize: 13, background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer' }}
            >
              Устгах ({selected.size})
            </button>
          )}
          <button
            onClick={() => setShowModal(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 12, fontWeight: 600, fontSize: 13, background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: 'white', border: 'none', cursor: 'pointer', boxShadow: '0 2px 10px rgba(124,58,237,0.35)' }}
          >
            + Хичээл нэмэх
          </button>
        </div>
      </div>

      {lessons.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 0', background: 'var(--c-card)', borderRadius: 20, border: '1px solid var(--c-border)' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📖</div>
          <p style={{ fontWeight: 700, fontSize: 15, color: 'var(--c-text)', margin: '0 0 6px' }}>Хичээл байхгүй</p>
          <p style={{ fontSize: 13, color: 'var(--c-text-dim)', margin: '0 0 20px' }}>Эхний хичээлийг нэмээрэй</p>
          <button
            onClick={() => setShowModal(true)}
            style={{ padding: '10px 24px', borderRadius: 12, fontWeight: 600, fontSize: 13, background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: 'white', border: 'none', cursor: 'pointer' }}
          >
            Хичээл нэмэх
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          {Object.entries(groups).map(([label, groupLessons]) => {
            const quiz = existingQuizzes[label];
            const isGenerating = generatingLabel === label;
            return (
              <div key={label}>
                {/* Label header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--c-text)' }}>{label}</span>
                  <span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 99, background: 'rgba(124,58,237,0.2)', color: '#c084fc', fontWeight: 600 }}>
                    {groupLessons.length} хичээл
                  </span>
                  {quiz && (
                    <span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 99, fontWeight: 600, background: 'rgba(52,211,153,0.15)', color: '#34d399' }}>
                      ✓ {quiz.questions.length} асуулт
                    </span>
                  )}
                  <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
                    {quiz && (
                      <button
                        onClick={() => openEditQuiz(quiz)}
                        style={{ fontSize: 12, padding: '6px 14px', borderRadius: 10, fontWeight: 600, background: 'rgba(124,58,237,0.18)', color: '#c084fc', border: '1px solid rgba(168,85,247,0.2)', cursor: 'pointer' }}
                      >
                        Засах
                      </button>
                    )}
                    <button
                      onClick={() => setGenerateDialogLabel(label)}
                      disabled={isGenerating}
                      style={{ fontSize: 12, padding: '6px 14px', borderRadius: 10, fontWeight: 600, background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: 'white', border: 'none', cursor: isGenerating ? 'not-allowed' : 'pointer', opacity: isGenerating ? 0.5 : 1 }}
                    >
                      {isGenerating ? 'Үүсгэж байна...' : quiz ? 'Quiz Дахин үүсгэх' : 'Quiz үүсгэх'}
                    </button>
                  </div>
                </div>

                {/* Lessons grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
                  {groupLessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      onClick={() => toggleSelect(lesson.id)}
                      style={{
                        background: selected.has(lesson.id) ? 'rgba(124,58,237,0.15)' : 'var(--c-card)',
                        borderRadius: 16,
                        padding: '18px 20px',
                        cursor: 'pointer',
                        border: `2px solid ${selected.has(lesson.id) ? '#7c3aed' : 'var(--c-border)'}`,
                        transition: 'all 0.15s',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontSize: 20 }}>{TYPE_ICON[lesson.type] ?? '📁'}</span>
                        <input
                          type="checkbox"
                          readOnly
                          checked={selected.has(lesson.id)}
                          style={{ width: 16, height: 16, accentColor: '#7c3aed', pointerEvents: 'none' }}
                        />
                      </div>
                      <p style={{ fontWeight: 600, fontSize: 13, color: 'var(--c-text)', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{lesson.title}</p>
                      <p style={{ fontSize: 12, color: 'var(--c-text-muted)', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.5 }}>{lesson.description}</p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
                        <a
                          href={lesson.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={e => e.stopPropagation()}
                          style={{ fontSize: 12, fontWeight: 600, color: '#a855f7', textDecoration: 'none' }}
                        >
                          Нээх →
                        </a>
                        <button
                          onClick={e => { e.stopPropagation(); setEditLesson({ id: lesson.id, title: lesson.title, desc: lesson.description, label: lesson.label }); }}
                          style={{ fontSize: 12, padding: '4px 12px', borderRadius: 8, fontWeight: 600, background: 'var(--c-chip)', color: 'var(--c-text-2)', border: '1px solid var(--c-border)', cursor: 'pointer' }}
                        >
                          ✏️ Засах
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quiz Generate Dialog */}
      {generateDialogLabel && (
        <div style={modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) setGenerateDialogLabel(null); }}>
          <div style={modalBox}>
            <div style={modalHeader}>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: 15, color: 'var(--c-text)', margin: 0 }}>Quiz үүсгэх</h2>
                <p style={{ fontSize: 12, color: 'var(--c-text-dim)', margin: '3px 0 0' }}>{generateDialogLabel}</p>
              </div>
              <button
                onClick={() => setGenerateDialogLabel(null)}
                style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--c-chip)', border: 'none', color: 'var(--c-text-2)', fontSize: 18, cursor: 'pointer' }}
              >×</button>
            </div>
            <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text-2)', display: 'block', marginBottom: 6 }}>
                  Суралцагчид юу мэдэх ёстой вэ?
                </label>
                <textarea
                  value={quizContexts[generateDialogLabel] ?? ''}
                  onChange={(e) => setQuizContexts((c) => ({ ...c, [generateDialogLabel]: e.target.value }))}
                  rows={4}
                  placeholder={`"${generateDialogLabel}" сэдвээр суралцагчид юу мэдэх ёстойг тайлбарлаарай.`}
                  style={{ ...inputStyle, resize: 'none' }}
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={() => setGenerateDialogLabel(null)}
                  style={{ flex: 1, padding: '10px 0', borderRadius: 12, fontSize: 13, fontWeight: 600, background: 'transparent', border: '1px solid var(--c-border-strong)', color: 'var(--c-text-2)', cursor: 'pointer' }}
                >Болих</button>
                <button
                  onClick={() => handleGenerateQuiz(generateDialogLabel)}
                  disabled={(!quizContexts[generateDialogLabel]?.trim() && !existingQuizzes[generateDialogLabel]) || generatingLabel === generateDialogLabel}
                  style={{ flex: 1, padding: '10px 0', borderRadius: 12, fontSize: 13, fontWeight: 700, background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: 'white', border: 'none', cursor: 'pointer', opacity: (!quizContexts[generateDialogLabel]?.trim() && !existingQuizzes[generateDialogLabel]) || generatingLabel === generateDialogLabel ? 0.4 : 1 }}
                >
                  {generatingLabel === generateDialogLabel ? 'Үүсгэж байна...' : existingQuizzes[generateDialogLabel] ? 'Quiz Дахин үүсгэх' : 'Quiz үүсгэх'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Edit Modal */}
      {editingQuiz && (
        <div style={modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) setEditingQuiz(null); }}>
          <div style={{ ...modalBox, maxWidth: 680, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ ...modalHeader, flexShrink: 0 }}>
              <h2 style={{ fontWeight: 700, fontSize: 15, color: 'var(--c-text)', margin: 0 }}>Quiz засах — {editingQuiz.label}</h2>
              <button
                onClick={() => setEditingQuiz(null)}
                style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--c-chip)', border: 'none', color: 'var(--c-text-2)', fontSize: 18, cursor: 'pointer' }}
              >×</button>
            </div>
            <div style={{ overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
              {editQuestions.map((q, qi) => (
                <div key={q.id} style={{ borderRadius: 16, padding: '18px 20px', border: '1px solid var(--c-border)', background: 'var(--c-input)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: 'rgba(124,58,237,0.2)', color: '#c084fc' }}>{qi + 1}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text)' }}>Асуулт</span>
                  </div>
                  <textarea
                    value={q.question}
                    onChange={(e) => updateQ(qi, 'question', e.target.value)}
                    rows={2}
                    style={{ ...inputStyle, resize: 'none', marginBottom: 14 }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--c-text-muted)', margin: 0 }}>Сонголтууд</p>
                    {q.options.map((opt: string, oi: number) => (
                      <div key={oi} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input
                          value={opt}
                          onChange={(e) => updateOption(qi, oi, e.target.value)}
                          style={{ ...inputStyle, flex: 1, borderColor: q.correctAnswer === opt ? '#34d399' : 'var(--c-border-strong)' }}
                        />
                        <button
                          onClick={() => updateQ(qi, 'correctAnswer', opt)}
                          style={{
                            fontSize: 12, padding: '8px 12px', borderRadius: 10, fontWeight: 600, flexShrink: 0, cursor: 'pointer', border: 'none',
                            background: q.correctAnswer === opt ? 'rgba(52,211,153,0.15)' : 'var(--c-chip)',
                            color: q.correctAnswer === opt ? '#34d399' : 'var(--c-text-muted)',
                          }}
                        >
                          {q.correctAnswer === opt ? '✓ Зөв' : 'Зөв'}
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => saveQuestion(qi)}
                    disabled={savingQuestion === q.id}
                    style={{ padding: '8px 20px', borderRadius: 10, fontSize: 13, fontWeight: 700, background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: 'white', border: 'none', cursor: 'pointer', opacity: savingQuestion === q.id ? 0.5 : 1 }}
                  >
                    {savingQuestion === q.id ? 'Хадгалж байна...' : 'Хадгалах'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Lesson Modal */}
      {showModal && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <div style={modalHeader}>
              <h2 style={{ fontWeight: 700, fontSize: 15, color: 'var(--c-text)', margin: 0 }}>Хичээл нэмэх</h2>
              <button
                onClick={resetModal}
                style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--c-chip)', border: 'none', color: 'var(--c-text-2)', fontSize: 18, cursor: 'pointer' }}
              >×</button>
            </div>
            <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {([
                { label: 'Гарчиг', key: 'title', ph: 'Хичээлийн нэр' },
                { label: 'Тайлбар', key: 'desc', ph: 'Оюутнууд юу сурах вэ?' },
                { label: 'Сэдэв / Label', key: 'label', ph: 'Интеграл, DNA…' },
              ] as const).map(({ label, key, ph }) => (
                <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text-2)' }}>{label}</label>
                  <input
                    value={form[key]}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    placeholder={ph}
                    style={inputStyle}
                  />
                </div>
              ))}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text-2)' }}>Файл</label>
                <input ref={fileRef} type="file" accept={ALL_FILES} style={{ display: 'none' }} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  style={{ ...inputStyle, textAlign: 'left', cursor: 'pointer', color: file ? 'var(--c-text)' : 'var(--c-text-dim)' }}
                >
                  {file ? file.name : 'Файл сонгох…'}
                </button>
              </div>
              {saveError && <p style={{ fontSize: 12, color: '#ef4444', margin: 0 }}>{saveError}</p>}
              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button
                  onClick={resetModal}
                  style={{ flex: 1, padding: '10px 0', borderRadius: 12, fontSize: 13, fontWeight: 600, background: 'transparent', border: '1px solid var(--c-border-strong)', color: 'var(--c-text-2)', cursor: 'pointer' }}
                >Болих</button>
                <button
                  onClick={save}
                  disabled={!form.title || !file || !teacherId || uploading}
                  style={{ flex: 1, padding: '10px 0', borderRadius: 12, fontSize: 13, fontWeight: 700, background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: 'white', border: 'none', cursor: 'pointer', opacity: !form.title || !file || !teacherId || uploading ? 0.4 : 1 }}
                >
                  {uploading ? 'Хуулж байна…' : 'Нэмэх'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Lesson Modal */}
      {editLesson && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <div style={modalHeader}>
              <h2 style={{ fontWeight: 700, fontSize: 15, color: 'var(--c-text)', margin: 0 }}>Хичээл засах</h2>
              <button
                onClick={() => setEditLesson(null)}
                style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--c-chip)', border: 'none', color: 'var(--c-text-2)', fontSize: 18, cursor: 'pointer' }}
              >×</button>
            </div>
            <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {([
                { label: 'Гарчиг', key: 'title', ph: 'Хичээлийн нэр' },
                { label: 'Тайлбар', key: 'desc', ph: 'Оюутнууд юу сурах вэ?' },
                { label: 'Сэдэв / Label', key: 'label', ph: 'Интеграл, DNA…' },
              ] as const).map(({ label, key, ph }) => (
                <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text-2)' }}>{label}</label>
                  <input
                    value={editLesson[key]}
                    onChange={e => setEditLesson(prev => prev ? { ...prev, [key]: e.target.value } : prev)}
                    placeholder={ph}
                    style={inputStyle}
                  />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button
                  onClick={() => setEditLesson(null)}
                  style={{ flex: 1, padding: '10px 0', borderRadius: 12, fontSize: 13, fontWeight: 600, background: 'transparent', border: '1px solid var(--c-border-strong)', color: 'var(--c-text-2)', cursor: 'pointer' }}
                >Болих</button>
                <button
                  onClick={handleEditSave}
                  disabled={!editLesson.title || editSaving}
                  style={{ flex: 1, padding: '10px 0', borderRadius: 12, fontSize: 13, fontWeight: 700, background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: 'white', border: 'none', cursor: 'pointer', opacity: !editLesson.title || editSaving ? 0.4 : 1 }}
                >
                  {editSaving ? 'Хадгалж байна…' : 'Хадгалах'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        input::placeholder, textarea::placeholder { color: var(--c-placeholder) !important; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: var(--c-scrollbar); border-radius: 3px; }
      `}</style>
    </div>
  );
}
