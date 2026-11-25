'use client';

import { useSignIn } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';

export default function LoginPage() {
  const { signIn } = useSignIn();
  const router = useRouter();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!signIn) return;
    setError('');
    setLoading(true);
    try {
      await (signIn as any).create({ identifier: email, password });
      router.push('/dashboard' as any);
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? err.message ?? 'Нэвтрэхэд алдаа гарлаа.');
    } finally {
      setLoading(false);
    }
  }

  const autofillStudent = () => {
    setEmail('sln661431@gmail.com');
    setPassword('Sevo1234');
  };

  const autofillTeacher = () => {
    setEmail('Khusele11@gmail.com');
    setPassword('Husel1120');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden" style={{ background: '#0d0d1f' }}>

      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-72 h-72 rounded-full opacity-10" style={{ background: '#6C63FF' }} />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-64 h-64 rounded-full opacity-10" style={{ background: '#FFD700' }} />
      <div
        className="pointer-events-none absolute top-1/2 right-0 w-48 h-48 -translate-y-1/2"
        style={{ background: '#6C63FF', borderRadius: '40% 60% 70% 30% / 40% 50% 60% 50%', opacity: 0.07 }}
      />

      {/* Dot grid */}
      <div className="pointer-events-none absolute top-8 right-10 opacity-20">
        <div className="grid grid-cols-5 gap-2">
          {[...Array(20)].map((_, i) => (
            <span key={i} className="w-1.5 h-1.5 rounded-full block" style={{ background: '#6C63FF' }} />
          ))}
        </div>
      </div>

      <div className="relative w-full max-w-md">

        {/* Logo */}
        <Link href="/landing" className="flex items-center gap-2 mb-8 select-none w-fit">
          <span className="w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-sm" style={{ background: '#6C63FF' }}>
            O
          </span>
          <span className="font-extrabold text-lg tracking-tight" style={{ color: '#ffffff' }}>
            Only<span style={{ color: '#6C63FF' }}>Students</span>
          </span>
        </Link>

        {/* Card */}
        <div className="rounded-3xl p-8" style={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.07)' }}>

          {/* Header */}
          <div className="mb-7">
            <div className="flex gap-1.5 mb-4">
              {[...Array(4)].map((_, i) => (
                <span key={i} className="w-1.5 h-1.5 rounded-full" style={{ background: i % 2 === 0 ? '#6C63FF' : '#FFD700', opacity: 0.7 }} />
              ))}
            </div>
            <h1 className="text-3xl font-black tracking-tight" style={{ color: '#ffffff' }}>Тавтай морил</h1>
            <p className="text-sm mt-1.5" style={{ color: 'rgba(255,255,255,0.45)' }}>Бүртгэлээрээ нэвтэрнэ үү</p>
          </div>

          {/* Autofill buttons */}
          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={autofillStudent}
              className="flex-1 py-2 rounded-xl text-sm font-bold"
              style={{ background: 'rgba(108,99,255,0.15)', color: '#6C63FF' }}
            >
              🎓 Student
            </button>
            <button
              type="button"
              onClick={autofillTeacher}
              className="flex-1 py-2 rounded-xl text-sm font-bold"
              style={{ background: 'rgba(245,158,11,0.15)', color: '#F59E0B' }}
            >
              📚 Teacher
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold" style={{ color: 'rgba(255,255,255,0.7)' }}>И-мэйл</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="та@example.mn"
                required
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all auth-input"
                style={{ border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.06)', color: '#ffffff' }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold" style={{ color: 'rgba(255,255,255,0.7)' }}>Нууц үг</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all auth-input"
                style={{ border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.06)', color: '#ffffff' }}
              />
            </div>

            {error && (
              <p className="text-sm px-4 py-2.5 rounded-xl" style={{ color: '#f87171', background: 'rgba(220,38,38,0.12)' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all hover:opacity-90 active:scale-[0.98] mt-1"
              style={{ background: '#6C63FF', opacity: loading ? 0.7 : 1, boxShadow: '0 6px 24px rgba(108,99,255,0.35)' }}
            >
              {loading ? 'Уншиж байна…' : 'Нэвтрэх →'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
            <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>эсвэл</span>
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
          </div>

          <Link
            href="/signup"
            className="w-full py-3 rounded-xl font-bold text-sm text-center block transition-all active:scale-[0.98]"
            style={{ color: '#6C63FF', border: '1.5px solid #6C63FF', background: 'transparent' }}
          >
            Бүртгүүлэх
          </Link>
        </div>
      </div>

      <style>{`.auth-input::placeholder { color: rgba(255,255,255,0.25) !important; }`}</style>
    </div>
  );
}
