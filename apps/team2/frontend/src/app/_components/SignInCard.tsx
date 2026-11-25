'use client';

import { useSignIn } from '@clerk/nextjs/legacy';
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import ClerkWidgetState from '@/app/_components/ClerkWidgetState';
import { formatClerkError } from '@/lib/format-clerk-error';

export default function SignInCard() {
  const router = useRouter();
  const { isLoaded, signIn, setActive } = useSignIn();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Forgot password state
  const [view, setView] = useState<'login' | 'forgot' | 'reset'>('login');
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const submitSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isLoaded || isSubmitting) return;

    if (!email.trim() || !password) {
      setError('Email and password are required');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const attempt = await signIn.create({
        identifier: email.trim(),
        password,
      });

      if (attempt.status !== 'complete' || !attempt.createdSessionId) {
        setError('Login could not be completed');
        setIsSubmitting(false);
        return;
      }

      if (!setActive) {
        setError('Clerk session activation is unavailable');
        setIsSubmitting(false);
        return;
      }

      await setActive({ session: attempt.createdSessionId });
      router.replace('/');
    } catch (caughtError) {
      setError(formatClerkError(caughtError, 'Login failed'));
      setIsSubmitting(false);
    }
  };

  const submitForgotPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isLoaded || isSubmitting) return;

    if (!forgotEmail.trim()) {
      setError('Email is required');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: forgotEmail.trim(),
      });
      setView('reset');
      setIsSubmitting(false);
    } catch (caughtError) {
      setError(formatClerkError(caughtError, 'Could not send reset email'));
      setIsSubmitting(false);
    }
  };

  const submitResetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isLoaded || isSubmitting) return;

    if (!resetCode.trim() || !newPassword) {
      setError('Code and new password are required');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const attempt = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: resetCode.trim(),
        password: newPassword,
      });

      if (attempt.status !== 'complete' || !attempt.createdSessionId) {
        setError('Password reset could not be completed');
        setIsSubmitting(false);
        return;
      }

      if (!setActive) {
        setError('Clerk session activation is unavailable');
        setIsSubmitting(false);
        return;
      }

      await setActive({ session: attempt.createdSessionId });
      router.replace('/');
    } catch (caughtError) {
      setError(formatClerkError(caughtError, 'Password reset failed'));
      setIsSubmitting(false);
    }
  };

  if (view === 'forgot') {
    return (
      <ClerkWidgetState title="Forgot password">
        <form onSubmit={submitForgotPassword} className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
              Password recovery
            </p>
            <h3 className="text-2xl font-semibold text-white">Reset your password</h3>
            <p className="text-sm leading-6 text-slate-300">
              Enter your email and we&apos;ll send you a reset code.
            </p>
          </div>

          <label className="block space-y-2">
            <span className="text-sm text-slate-300">Email</span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
              <Mail className="h-4 w-4 text-slate-500" />
              <input
                type="email"
                autoComplete="email"
                value={forgotEmail}
                onChange={(event) => setForgotEmail(event.target.value)}
                placeholder="name@gmail.com"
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
            {isSubmitting ? 'Sending...' : 'Send reset code'}
          </button>

          <button
            type="button"
            onClick={() => { setView('login'); setError(''); }}
            className="w-full text-sm text-slate-400 transition hover:text-slate-300"
          >
            Back to login
          </button>
        </form>
      </ClerkWidgetState>
    );
  }

  if (view === 'reset') {
    return (
      <ClerkWidgetState title="Reset password">
        <form onSubmit={submitResetPassword} className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
              Password recovery
            </p>
            <h3 className="text-2xl font-semibold text-white">Enter new password</h3>
            <p className="text-sm leading-6 text-slate-300">
              Check your email for the reset code sent to{' '}
              <span className="font-semibold text-white">{forgotEmail}</span>.
            </p>
          </div>

          <label className="block space-y-2">
            <span className="text-sm text-slate-300">Reset code</span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
              <ShieldCheck className="h-4 w-4 text-slate-500" />
              <input
                value={resetCode}
                onChange={(event) => setResetCode(event.target.value)}
                placeholder="123456"
                className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
              />
            </div>
          </label>

          <label className="block space-y-2">
            <span className="text-sm text-slate-300">New password</span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
              <LockKeyhole className="h-4 w-4 text-slate-500" />
              <input
                type={showNewPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="New password"
                className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="text-slate-500 transition hover:text-slate-300"
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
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
            {isSubmitting ? 'Resetting...' : 'Reset password'}
          </button>

          <button
            type="button"
            onClick={() => { setView('forgot'); setError(''); }}
            className="w-full text-sm text-slate-400 transition hover:text-slate-300"
          >
            Back
          </button>
        </form>
      </ClerkWidgetState>
    );
  }

  return (
    <ClerkWidgetState title="Login">
      <form onSubmit={submitSignIn} className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
            Account access
          </p>
          <h3 className="text-2xl font-semibold text-white">Log in to your space</h3>
          <p className="text-sm leading-6 text-slate-300">
            Enter your email and password to continue.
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
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-300">Password</span>
            <button
              type="button"
              onClick={() => { setView('forgot'); setForgotEmail(email); setError(''); }}
              className="text-xs text-purple-300 transition hover:text-purple-200"
            >
              Forgot password?
            </button>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
            <LockKeyhole className="h-4 w-4 text-slate-500" />
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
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
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>

        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
          New here?{' '}
          <Link href="/sign-up" className="font-semibold text-purple-300 transition hover:text-purple-200">
            Create account
          </Link>
        </div>
      </form>
    </ClerkWidgetState>
  );
}
