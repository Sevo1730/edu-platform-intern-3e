'use client';

import { useSignUp } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';

type Role = 'student' | 'teacher';
type Step = 'form' | 'verify';

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden" style={{ background: '#0d0d1f' }}>
    <div className="pointer-events-none absolute -top-32 -right-32 w-72 h-72 rounded-full opacity-10" style={{ background: '#6C63FF' }} />
    <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full opacity-10" style={{ background: '#FFD700' }} />
    <div
      className="pointer-events-none absolute top-1/2 left-0 w-48 h-48 -translate-y-1/2"
      style={{ background: '#FFD700', borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%', opacity: 0.07 }}
    />
    <div className="pointer-events-none absolute bottom-8 right-10 opacity-20">
      <div className="grid grid-cols-5 gap-2">
        {[...Array(20)].map((_, i) => (
          <span key={i} className="w-1.5 h-1.5 rounded-full block" style={{ background: '#6C63FF' }} />
        ))}
      </div>
    </div>

    <div className="relative w-full max-w-md">
      <Link href="/landing" className="flex items-center gap-2 mb-8 select-none w-fit">
        <span className="w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-sm" style={{ background: '#6C63FF' }}>O</span>
        <span className="font-extrabold text-lg tracking-tight" style={{ color: '#ffffff' }}>
          Only<span style={{ color: '#6C63FF' }}>Students</span>
        </span>
      </Link>
      {children}
    </div>

    <style>{`.auth-input::placeholder { color: rgba(255,255,255,0.25) !important; }`}</style>
  </div>
);

export default function SignupPage() {
  const { signUp } = useSignUp();
  const router = useRouter();
  const [role, setRole] = useState<Role>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<Step>('form');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (!signUp) return;
    if (password.length < 8) {
      setError('Нууц үг хамгийн багадаа 8 тэмдэгт байх ёстой.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      await (signUp as any).create({
        firstName: name.split(' ')[0],
        lastName: name.split(' ').slice(1).join(' ') || undefined,
        emailAddress: email,
        password,
        unsafeMetadata: { role },
      });

      await (signUp as any).sendEmailCode();
      setStep('verify');
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? err.message ?? 'Бүртгэхэд алдаа гарлаа.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!signUp) return;
    setError('');
    setLoading(true);

    try {
      await (signUp as any).verifyEmailCode({ code });
      router.push('/dashboard' as any);
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? 'Код буруу байна.');
    } finally {
      setLoading(false);
    }
  }

  if (step === 'verify') {
    return (
      <Wrapper>
        <div className="rounded-3xl p-8" style={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="mb-7">
            <div className="flex gap-1.5 mb-4">
              {[...Array(4)].map((_, i) => (
                <span key={i} className="w-1.5 h-1.5 rounded-full" style={{ background: i % 2 === 0 ? '#6C63FF' : '#FFD700', opacity: 0.7 }} />
              ))}
            </div>

            <h1 className="text-3xl font-black tracking-tight" style={{ color: '#ffffff' }}>И-мэйл баталгаажуулах</h1>
            <p className="text-sm mt-1.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
              <span style={{ color: '#6C63FF' }}>{email}</span> хаяг руу код илгээлээ
            </p>
          </div>

          <form onSubmit={handleVerify} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold" style={{ color: 'rgba(255,255,255,0.7)' }}>
                Баталгаажуулах код
              </label>

              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="123456"
                required
                maxLength={6}
                className="w-full px-4 py-3 rounded-xl outline-none text-center text-2xl tracking-[0.5em] font-bold transition-all auth-input"
                style={{ border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.06)', color: '#6C63FF' }}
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
              className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ background: '#6C63FF', opacity: loading ? 0.7 : 1, boxShadow: '0 6px 24px rgba(108,99,255,0.35)' }}
            >
              {loading ? 'Шалгаж байна…' : 'Баталгаажуулах →'}
            </button>
          </form>
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <div className="rounded-3xl p-8" style={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="mb-7">
          <div className="flex gap-1.5 mb-4">
            {[...Array(4)].map((_, i) => (
              <span key={i} className="w-1.5 h-1.5 rounded-full" style={{ background: i % 2 === 0 ? '#6C63FF' : '#FFD700', opacity: 0.7 }} />
            ))}
          </div>

          <h1 className="text-3xl font-black tracking-tight" style={{ color: '#ffffff' }}>Бүртгэл үүсгэх</h1>
          <p className="text-sm mt-1.5" style={{ color: 'rgba(255,255,255,0.45)' }}>Шилдэгүүдээс суралцаж эхэл</p>
        </div>

        <div className="flex p-1 rounded-2xl mb-6 gap-1" style={{ background: 'rgba(255,255,255,0.06)' }}>
          {(['student', 'teacher'] as Role[]).map(r => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className="flex-1 py-2.5 text-sm font-bold rounded-xl transition-all"
              style={role === r
                ? { background: '#6C63FF', color: 'white', boxShadow: '0 4px 12px rgba(108,99,255,0.3)' }
                : { color: 'rgba(255,255,255,0.4)' }
              }
            >
              {r === 'student' ? '🎓 Оюутан' : '📚 Багш'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSignup} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold" style={{ color: 'rgba(255,255,255,0.7)' }}>Бүтэн нэр</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Бүтэн нэр"
              required
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all auth-input"
              style={{ border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.06)', color: '#ffffff' }}
            />

            <label className="text-sm font-semibold" style={{ color: 'rgba(255,255,255,0.7)' }}>И-мэйл</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="И-мэйл"
              required
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all auth-input"
              style={{ border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.06)', color: '#ffffff' }}
            />

            <label className="text-sm font-semibold" style={{ color: 'rgba(255,255,255,0.7)' }}>Нууц үг</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Нууц үг"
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
            {loading ? 'Бүртгэж байна…' : `${role === 'student' ? 'Оюутан' : 'Багш'} бүртгэл үүсгэх →`}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>эсвэл</span>
          <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
        </div>

        <Link
          href="/login"
          className="w-full py-3 rounded-xl font-bold text-sm text-center block transition-all active:scale-[0.98]"
          style={{ color: '#6C63FF', border: '1.5px solid #6C63FF', background: 'transparent' }}
        >
          Нэвтрэх
        </Link>
      </div>
    </Wrapper>
  );
}
