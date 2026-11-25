'use client';

import { useSignUp } from '@clerk/nextjs/legacy';
import {
  BriefcaseBusiness,
  Building2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import ClerkWidgetState from '@/app/_components/ClerkWidgetState';
import { formatClerkError } from '@/lib/format-clerk-error';

const PENDING_ROLE_KEY = 'team2_pending_role';
const PENDING_INVITE_KEY = 'team2_pending_invite_code';
const PENDING_DEPARTMENT_KEY = 'team2_pending_department';
const PENDING_USERNAME_KEY = 'team2_pending_username';

function normalizeInviteCode(value: string) {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
}

export default function SignUpCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoaded, signUp, setActive } = useSignUp();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [role, setRole] = useState<'BOSS' | 'EMPLOYEE'>('BOSS');
  const [inviteCode, setInviteCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const normalizedInviteCode = normalizeInviteCode(inviteCode);
  const normalizedDepartment = department.trim();
  const normalizedUsername = username.trim();

  const clearPendingIntent = () => {
    window.localStorage.removeItem(PENDING_ROLE_KEY);
    window.localStorage.removeItem(PENDING_INVITE_KEY);
    window.localStorage.removeItem(PENDING_DEPARTMENT_KEY);
    window.localStorage.removeItem(PENDING_USERNAME_KEY);
  };

  useEffect(() => {
    const roleParam = searchParams.get('role');
    const storedRole = window.localStorage.getItem(PENDING_ROLE_KEY);
    const storedInviteCode = window.localStorage.getItem(PENDING_INVITE_KEY) ?? '';
    const storedDepartment = window.localStorage.getItem(PENDING_DEPARTMENT_KEY) ?? '';
    const storedUsername = window.localStorage.getItem(PENDING_USERNAME_KEY) ?? '';

    if (storedDepartment) setDepartment(storedDepartment);
    if (storedUsername) setUsername(storedUsername);

    if (roleParam === 'EMPLOYEE') {
      setRole('EMPLOYEE');
      setInviteCode(storedInviteCode);
      window.localStorage.setItem(PENDING_ROLE_KEY, 'EMPLOYEE');
      return;
    }

    if (roleParam === 'BOSS') {
      setRole('BOSS');
      window.localStorage.setItem(PENDING_ROLE_KEY, 'BOSS');
      window.localStorage.removeItem(PENDING_INVITE_KEY);
      return;
    }

    if (storedRole === 'EMPLOYEE') {
      setRole('EMPLOYEE');
      setInviteCode(storedInviteCode);
      return;
    }

    window.localStorage.setItem(PENDING_ROLE_KEY, 'BOSS');
    window.localStorage.removeItem(PENDING_INVITE_KEY);
  }, [searchParams]);

  useEffect(() => {
    window.localStorage.setItem(PENDING_ROLE_KEY, role);

    if (role === 'EMPLOYEE' && normalizedInviteCode) {
      window.localStorage.setItem(PENDING_INVITE_KEY, normalizedInviteCode);
    } else {
      window.localStorage.removeItem(PENDING_INVITE_KEY);
    }

    if (normalizedDepartment) {
      window.localStorage.setItem(PENDING_DEPARTMENT_KEY, normalizedDepartment);
    } else {
      window.localStorage.removeItem(PENDING_DEPARTMENT_KEY);
    }

    if (normalizedUsername) {
      window.localStorage.setItem(PENDING_USERNAME_KEY, normalizedUsername);
    } else {
      window.localStorage.removeItem(PENDING_USERNAME_KEY);
    }
  }, [normalizedDepartment, normalizedInviteCode, normalizedUsername, role]);

  const completeProfile = async () => {
    const response = await fetch('/api/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role,
        username: normalizedUsername || undefined,
        inviteCode: role === 'EMPLOYEE' ? normalizedInviteCode : undefined,
        department: normalizedDepartment,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error ?? 'Could not finish account setup');
    }

    clearPendingIntent();
    router.replace('/homepage');
  };

  const activateAndFinalize = async (sessionId: string) => {
    if (!setActive) {
      throw new Error('Clerk session activation is unavailable');
    }

    await setActive({ session: sessionId });
    await completeProfile();
  };

  const submitSignUp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isLoaded || isSubmitting) return;

    if (!email.trim() || !password || !normalizedUsername || !normalizedDepartment) {
      setError('Email, username, password, and position are required');
      return;
    }

    if (role === 'EMPLOYEE' && !normalizedInviteCode) {
      setError('Boss invite code is required for employee sign up');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const attempt = await signUp.create({
        emailAddress: email.trim(),
        password,
      });

      if (attempt.status === 'complete' && attempt.createdSessionId) {
        await activateAndFinalize(attempt.createdSessionId);
        return;
      }

      await signUp.prepareEmailAddressVerification({
        strategy: 'email_code',
      });
      setNeedsVerification(true);
      setIsSubmitting(false);
    } catch (caughtError) {
      setError(formatClerkError(caughtError, 'Sign up failed'));
      setIsSubmitting(false);
    }
  };

  const submitVerification = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isLoaded || isSubmitting) return;

    if (!verificationCode.trim()) {
      setError('Verification code is required');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const attempt = await signUp.attemptEmailAddressVerification({
        code: verificationCode.trim(),
      });

      if (attempt.status !== 'complete' || !attempt.createdSessionId) {
        setError('Email verification is not complete yet');
        setIsSubmitting(false);
        return;
      }

      await activateAndFinalize(attempt.createdSessionId);
    } catch (caughtError) {
      setError(formatClerkError(caughtError, 'Verification failed'));
      setIsSubmitting(false);
    }
  };

  if (needsVerification) {
    return (
      <ClerkWidgetState title="Verify email">
        <form onSubmit={submitVerification} className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
              One more step
            </p>
            <h3 className="text-2xl font-semibold text-white">Enter verification code</h3>
            <p className="text-sm leading-6 text-slate-300">
              We sent a code to <span className="font-semibold text-white">{email}</span>.
            </p>
          </div>

          <label className="block space-y-2">
            <span className="text-sm text-slate-300">Email code</span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
              <ShieldCheck className="h-4 w-4 text-slate-500" />
              <input
                value={verificationCode}
                onChange={(event) => setVerificationCode(event.target.value)}
                placeholder="123456"
                className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
              />
            </div>
          </label>

          {error && (
            <div className="rounded-2xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!isLoaded || isSubmitting}
            className="w-full rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:from-purple-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Verifying...' : 'Verify and continue'}
          </button>
        </form>
      </ClerkWidgetState>
    );
  }

  return (
    <ClerkWidgetState title="Create account">
      <form onSubmit={submitSignUp} className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
            Registration
          </p>
          <h3 className="text-2xl font-semibold text-white">Create your account</h3>
          <p className="text-sm leading-6 text-slate-300">
            Enter your details and position, then choose whether you are the boss or an employee.
          </p>
        </div>

        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Email</span>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
            <Mail className="h-4 w-4 text-slate-500" />
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@gmail.com"
              className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </label>

        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Username</span>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
            <User className="h-4 w-4 text-slate-500" />
            <input
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="your_username"
              className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </label>

        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Password</span>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
            <LockKeyhole className="h-4 w-4 text-slate-500" />
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Create password"
              className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-slate-500 transition hover:text-slate-300"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </label>

        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Position</span>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
            <Building2 className="h-4 w-4 text-slate-500" />
            <input
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              placeholder="Frontend intern, Designer, HR..."
              className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </label>

        <div className="space-y-3">
          <span className="text-sm text-slate-300">Choose role</span>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setRole('BOSS');
                setError('');
              }}
              className={`rounded-3xl border p-5 text-left transition ${
                role === 'BOSS'
                  ? 'border-purple-300/50 bg-purple-500/15'
                  : 'border-purple-400/25 bg-purple-500/10 hover:border-purple-300/50 hover:bg-purple-500/15'
              }`}
            >
              <div className="flex items-start gap-4 items-center">
                <div className="rounded-2xl bg-slate-950/70 p-3 text-purple-300">
                  <BriefcaseBusiness className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xl font-semibold text-white">Boss</div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setRole('EMPLOYEE');
                setError('');
              }}
              className={`rounded-3xl border p-5 text-left transition ${
                role === 'EMPLOYEE'
                  ? 'border-blue-400/45 bg-blue-500/12 shadow-[0_0_0_1px_rgba(96,165,250,0.12)]'
                  : 'border-blue-400/20 bg-blue-500/10 hover:border-blue-300/50 hover:bg-blue-500/15'
              }`}
            >
              <div className="flex items-start gap-4 items-center">
                <div className="rounded-2xl bg-slate-950/70 p-3 text-blue-300">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xl font-semibold text-white">Employee</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        {role === 'EMPLOYEE' && (
          <label className="block space-y-2">
            <span className="text-sm text-slate-300">Boss invite code</span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
              <ShieldCheck className="h-4 w-4 text-slate-500" />
              <input
                value={inviteCode}
                onChange={(event) => setInviteCode(event.target.value)}
                placeholder="TEAM2"
                className="w-full bg-transparent uppercase tracking-[0.2em] text-white outline-none placeholder:text-slate-500"
              />
            </div>
          </label>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!isLoaded || isSubmitting}
          className="w-full rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:from-purple-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Creating account...' : 'Sign Up'}
        </button>

        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
          Already have an account?{' '}
          <Link href="/sign-in" className="font-semibold text-purple-300 transition hover:text-purple-200">
            Login
          </Link>
        </div>
      </form>
    </ClerkWidgetState>
  );
}
