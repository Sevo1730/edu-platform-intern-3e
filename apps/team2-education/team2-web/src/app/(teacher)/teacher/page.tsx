'use client';

import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { getStoredUser } from '@/lib/auth';
import { TEACHER_QUERY, UPDATE_TEACHER_MUTATION, UPDATE_TEACHER_AI_MUTATION, UPDATE_TEACHER_IMAGE_MUTATION } from '@/lib/graphql/operations';
import { useUploadThing } from '@/lib/uploadthing';

const COLORS = ['#6366F1','#F59E0B','#10B981','#EF4444','#3B82F6','#8B5CF6','#EC4899','#14B8A6'];

const AI_FIELDS = [
  { key: 'aiTopic',         label: 'Хичээлийн сэдэв',  ph: 'Жишээ: Квант физик, Органик хими…' },
  { key: 'aiScope',         label: 'Хамрах хүрээ',      ph: 'Жишээ: Бүрэн ахисан түвшин…' },
  { key: 'aiApproach',      label: 'Заах арга барил',   ph: 'Жишээ: Практик жишээгээр…' },
  { key: 'aiTarget',        label: 'Зорилтот оюутнууд', ph: 'Жишээ: ЭЕШ бэлтгэж буй сурагчид…' },
  { key: 'aiPrerequisites', label: 'Урьдчилсан мэдлэг', ph: 'Жишээ: Үндсэн алгебр мэдэх…' },
];

// ── shared dark styles ─────────────────────────────────────────────────────────

const card: React.CSSProperties = {
  background: 'var(--c-card)',
  borderRadius: 16,
  border: '1px solid var(--c-border)',
  padding: '20px 22px',
};

const inp: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box' as const,
  background: 'var(--c-input)',
  border: '1px solid var(--c-border-strong)',
  borderRadius: 10, padding: '10px 14px',
  color: 'var(--c-text)', fontSize: 14, outline: 'none',
  fontFamily: 'inherit',
  boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.12)',
  transition: 'border-color 0.18s',
};

const lbl: React.CSSProperties = {
  fontSize: 13, fontWeight: 500,
  color: 'var(--c-text-muted)',
  display: 'block', marginBottom: 6,
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default function TeacherProfilePage() {
  const user = getStoredUser();
  const teacherId = user?.id ?? '';

  const [saved, setSaved] = useState(false);
  const [aiSaved, setAiSaved] = useState(false);
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const [form, setForm] = useState({ subject: '', bio: '', color: '#6366F1' });
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [aiForm, setAiForm] = useState({
    aiTopic: '', aiScope: '', aiApproach: '', aiTarget: '', aiPrerequisites: '',
  });

  const { data, loading } = useQuery(TEACHER_QUERY, {
    variables: { id: teacherId },
    skip: !teacherId,
  });

  const [updateTeacher, { loading: saveLoading }] = useMutation(UPDATE_TEACHER_MUTATION);
  const [updateTeacherAI, { loading: aiLoading }] = useMutation(UPDATE_TEACHER_AI_MUTATION);
  const [updateTeacherImage] = useMutation(UPDATE_TEACHER_IMAGE_MUTATION);
  const { startUpload } = useUploadThing('profileImage');

  useEffect(() => {
    const teacher = data?.teacher;
    if (!teacher) return;
    setForm({ subject: teacher.subject ?? '', bio: teacher.bio ?? '', color: teacher.color ?? '#6366F1' });
    if (teacher.profileImage) setPreviewImage(teacher.profileImage);
    setAiForm({
      aiTopic: teacher.aiTopic ?? '',
      aiScope: teacher.aiScope ?? '',
      aiApproach: teacher.aiApproach ?? '',
      aiTarget: teacher.aiTarget ?? '',
      aiPrerequisites: teacher.aiPrerequisites ?? '',
    });
  }, [data]);

  async function save() {
    if (!teacherId) return;
    try {
      await updateTeacher({ variables: { teacherId, ...form } });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) { console.error(e); }
  }

  async function saveAI() {
    if (!teacherId) return;
    try {
      await updateTeacherAI({ variables: { teacherId, ...aiForm } });
      setAiSaved(true);
      setTimeout(() => { setAiSaved(false); setAiDialogOpen(false); }, 1200);
    } catch (e) { console.error(e); }
  }

  const teacher = data?.teacher;
  const profileName = teacher?.name ?? user?.name ?? 'Таны нэр';
  const profileSubject = form.subject || 'Хичээлийн чиглэл';
  const profileBio = form.bio || 'Намтар энд харагдана...';
  const aiPreview = [
    { label: 'Сэдэв',      value: aiForm.aiTopic    || 'Квант физик, органик хими...' },
    { label: 'Хүрээ',      value: aiForm.aiScope    || 'Ахисан түвшин, үндсэн ойлголтууд...' },
    { label: 'Арга барил', value: aiForm.aiApproach || 'Практик жишээгээр, алхам алхмаар...' },
    { label: 'Зорилтот',  value: aiForm.aiTarget   || 'ЭЕШ бэлтгэж буй сурагчид...' },
  ];

  async function handleImageUpload(file: File) {
    if (!teacherId) return;
    setImageUploading(true);
    try {
      const res = await startUpload([file]);
      const url = res?.[0]?.ufsUrl ?? (res?.[0] as any)?.url;
      if (!url) throw new Error('Upload failed');
      setPreviewImage(url);
      await updateTeacherImage({ variables: { teacherId, profileImage: url } });
    } catch (e) { console.error(e); }
    finally { setImageUploading(false); }
  }

  if (loading) {
    return (
      <div style={{ padding: 32, background: 'var(--c-bg)', minHeight: '100%' }}>
        <p style={{ color: 'var(--c-text-muted)', fontSize: 14 }}>Уншиж байна...</p>
      </div>
    );
  }

  const avatarInitials = (teacher?.name ?? '').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div style={{ padding: '32px', maxWidth: 1100, margin: '0 auto', fontFamily: "'Nunito Sans', system-ui, sans-serif", color: 'var(--c-text)' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--c-text)', margin: '0 0 4px' }}>Миний профайл</h1>
      <p style={{ color: 'var(--c-text-dim)', fontSize: 14, margin: '0 0 28px' }}>Оюутнууд таныг хэрхэн харах вэ</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 380px', gap: 24, alignItems: 'start' }}>
        {/* ── Left column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Basic info */}
          <div style={card}>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--c-text)', margin: '0 0 16px' }}>Үндсэн мэдээлэл</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={lbl}>Хичээлийн чиглэл</label>
                <select
                  value={form.subject}
                  onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                  style={{ ...inp, cursor: 'pointer' }}
                  onFocus={e => (e.target.style.borderColor = 'rgba(168,85,247,0.5)')}
                  onBlur={e => (e.target.style.borderColor = 'var(--c-border-strong)')}
                >
                  <option value="">-- Сонгох --</option>
                  {['Математик','Физик','Хими','Биологи','Англи хэл','Монгол хэл','Түүх','Газарзүй','Програмчлал','Эдийн засаг','Урлаг','Бусад'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={lbl}>Намтар</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                  rows={4}
                  placeholder="Оюутнуудад өөрийн талаар хэлэх…"
                  style={{ ...inp, resize: 'vertical', lineHeight: 1.6 }}
                  onFocus={e => (e.target.style.borderColor = 'rgba(168,85,247,0.5)')}
                  onBlur={e => (e.target.style.borderColor = 'var(--c-border-strong)')}
                />
              </div>
            </div>
          </div>

          {/* Profile image */}
          <div style={card}>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--c-text)', margin: '0 0 14px' }}>Профайл зураг</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%', flexShrink: 0,
                background: previewImage ? 'transparent' : form.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, color: 'white', fontSize: 22,
                border: '2px solid var(--c-border-strong)', overflow: 'hidden',
              }}>
                {previewImage
                  ? <img src={previewImage} alt="profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : avatarInitials}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input
                  ref={imageInputRef}
                  type="file" accept="image/*"
                  style={{ display: 'none' }}
                  onChange={e => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); }}
                />
                <button
                  onClick={() => imageInputRef.current?.click()}
                  disabled={imageUploading}
                  style={{
                    padding: '8px 16px', borderRadius: 10, border: '1px solid var(--c-border-strong)',
                    background: 'var(--c-chip)', color: 'var(--c-text)', fontSize: 13,
                    fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  {imageUploading ? 'Хуулж байна...' : 'Зураг сонгох'}
                </button>
                <p style={{ fontSize: 11, color: 'var(--c-text-dim)', margin: 0 }}>JPG, PNG, WebP. Хамгийн их 5MB</p>
                {previewImage && (
                  <button
                    onClick={async () => {
                      setPreviewImage(null);
                      await updateTeacherImage({ variables: { teacherId, profileImage: '' } });
                    }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#f87171', fontSize: 12, fontWeight: 600, padding: 0, textAlign: 'left' as const }}
                  >
                    Зураг устгах
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Color picker */}
          <div style={card}>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--c-text)', margin: '0 0 14px' }}>Аватарын өнгө</h2>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setForm(f => ({ ...f, color: c }))}
                  style={{
                    width: 36, height: 36, borderRadius: '50%', background: c,
                    border: form.color === c ? '3px solid white' : '3px solid transparent',
                    cursor: 'pointer', padding: 0, outline: 'none',
                    boxShadow: form.color === c ? `0 0 0 2px ${c}, 0 3px 10px rgba(0,0,0,0.5)` : '0 2px 6px rgba(0,0,0,0.4)',
                    transition: 'all 0.18s',
                  }}
                />
              ))}
            </div>
          </div>

          <button
            onClick={save}
            disabled={saveLoading}
            style={{
              padding: '13px', borderRadius: 12, border: 'none', cursor: 'pointer',
              background: saved ? '#10b981' : 'var(--c-card)',
              border: '1px solid var(--c-border-strong)',
              color: saved ? 'white' : 'var(--c-text-2)',
              fontSize: 14, fontWeight: 700, transition: 'all 0.25s',
            }}
          >
            {saved ? '✓ Профайл хадгалагдлаа' : saveLoading ? 'Хадгалж байна…' : 'Профайл хадгалах'}
          </button>

          <button
            onClick={() => setAiDialogOpen(true)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '13px', borderRadius: 12, border: 'none', cursor: 'pointer',
              background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
              color: 'white', fontSize: 14, fontWeight: 700,
              boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
            }}
          >
            <span>✦</span> AI Chatbot тохиргоо
          </button>
        </div>

        {/* ── Right column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Preview */}
          <div style={card}>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--c-text-muted)', margin: '0 0 12px', letterSpacing: 0.5, textTransform: 'uppercase' }}>
              Урдчилан харах
            </p>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div style={{
                width: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                background: previewImage ? 'transparent' : form.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, color: 'white', fontSize: 16, overflow: 'hidden',
                border: '2px solid var(--c-border)',
              }}>
                {previewImage
                  ? <img src={previewImage} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : profileName.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--c-text)', margin: '0 0 3px' }}>{profileName}</p>
                <p style={{ fontSize: 12, color: 'var(--c-text-muted)', margin: 0 }}>{profileSubject}</p>
              </div>
            </div>
            <p style={{ fontSize: 12, color: 'var(--c-text-muted)', margin: '12px 0 0', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical' as any, overflow: 'hidden' }}>
              {profileBio}
            </p>
          </div>

          {/* Profile status */}
          <div style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--c-text)', margin: 0 }}>Профайл төлөв</h2>
              <span style={{ fontSize: 11, fontWeight: 700, background: 'rgba(16,185,129,0.15)', color: '#10b981', borderRadius: 20, padding: '3px 10px', border: '1px solid rgba(16,185,129,0.25)' }}>
                Идэвхтэй
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
              {[
                { value: String(teacher?.lessons?.length ?? 0), label: 'хичээл' },
                { value: String(teacher?.subscriberCount ?? 0), label: 'оюутан' },
                { value: String(teacher?.avgRating?.toFixed(1) ?? '0'), label: 'үнэлгээ' },
              ].map(item => (
                <div key={item.label} style={{ background: 'var(--c-input)', borderRadius: 10, padding: '12px 10px', textAlign: 'center', border: '1px solid var(--c-divider)' }}>
                  <p style={{ fontSize: 20, fontWeight: 800, color: '#a855f7', margin: '0 0 2px' }}>{item.value}</p>
                  <p style={{ fontSize: 11, color: 'var(--c-text-dim)', margin: 0 }}>{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* AI preview */}
          <div style={{ ...card, background: 'var(--c-surface)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 16 }}>✦</span>
              <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--c-text)', margin: 0 }}>AI preview</h2>
            </div>
            <p style={{ fontSize: 12, color: 'var(--c-text-dim)', margin: '0 0 14px', lineHeight: 1.5 }}>
              Оюутан асуух үед chatbot доорх мэдээлэлд тулгуурлана.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {aiPreview.map(item => (
                <div key={item.label} style={{ borderRadius: 10, padding: '10px 12px', background: 'var(--c-subtle)', border: '1px solid var(--c-divider)' }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: '#a855f7', margin: '0 0 3px' }}>{item.label}</p>
                  <p style={{ fontSize: 12, color: 'var(--c-text-2)', margin: 0, lineHeight: 1.5 }}>{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── AI Config Dialog ── */}
      {aiDialogOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backdropFilter: 'blur(6px)' }}
          onClick={e => { if (e.target === e.currentTarget) setAiDialogOpen(false); }}
        >
          <div style={{ background: 'var(--c-card)', borderRadius: 20, padding: 28, width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto', border: '1px solid var(--c-border-strong)', boxShadow: '0 24px 64px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>✦</span>
                <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--c-text)', margin: 0 }}>AI Chatbot тохиргоо</h2>
              </div>
              <button
                onClick={() => setAiDialogOpen(false)}
                style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--c-chip)', border: 'none', cursor: 'pointer', color: 'var(--c-text-muted)', fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >×</button>
            </div>
            <p style={{ fontSize: 12, color: 'var(--c-text-dim)', margin: '0 0 20px', lineHeight: 1.6 }}>
              Та хэдий чинээ дэлгэрэнгүй бичнэ, AI төдий чинээ сайн хариулна.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {AI_FIELDS.map(({ key, label, ph }) => (
                <div key={key}>
                  <label style={lbl}>{label}</label>
                  <textarea
                    value={aiForm[key as keyof typeof aiForm]}
                    onChange={e => setAiForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={ph}
                    rows={2}
                    style={{ ...inp, resize: 'vertical', lineHeight: 1.6 }}
                    onFocus={e => (e.target.style.borderColor = 'rgba(168,85,247,0.5)')}
                    onBlur={e => (e.target.style.borderColor = 'var(--c-border-strong)')}
                  />
                </div>
              ))}
            </div>
            <button
              onClick={saveAI}
              disabled={aiLoading}
              style={{
                marginTop: 20, width: '100%', padding: '13px', borderRadius: 12, border: 'none',
                background: aiSaved ? '#10b981' : 'linear-gradient(135deg,#7c3aed,#a855f7)',
                color: 'white', fontWeight: 700, fontSize: 14, cursor: 'pointer',
                opacity: aiLoading ? 0.7 : 1, transition: 'all 0.25s',
                boxShadow: '0 4px 16px rgba(124,58,237,0.35)',
              }}
            >
              {aiSaved ? '✓ AI тохиргоо хадгалагдлаа' : aiLoading ? 'Хадгалж байна…' : '✦ AI тохиргоо хадгалах'}
            </button>
          </div>
        </div>
      )}

      <style>{`
        option { background: var(--c-card) !important; color: var(--c-text) !important; }
        ::placeholder { color: var(--c-placeholder) !important; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: var(--c-scrollbar); border-radius: 3px; }
      `}</style>
    </div>
  );
}
