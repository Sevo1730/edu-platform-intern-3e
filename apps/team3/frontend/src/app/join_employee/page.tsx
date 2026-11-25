'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';

type State = 'idle' | 'loading' | 'error';

export default function JoinPage() {
  const [name, setName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [state, setState] = useState<State>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleJoin = async () => {
    if (!name.trim()) {
      setErrorMsg('Нэр оруулна уу');
      setState('error');
      return;
    }

    if (!joinCode.trim()) {
      setErrorMsg('Код оруулна уу');
      setState('error');
      return;
    }

    setState('loading');
    setErrorMsg('');

    const res = await fetch('/api/companies/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, joinCode }),
    });

    if (res.ok) {
      router.push('/user');
    } else {
      const data = await res.json();
      setErrorMsg(data.error ?? 'Код буруу байна. Дахин оролдоно уу.');
      setState('error');
    }
  };

  const handleChange =
    (field: 'name' | 'joinCode') => (e: React.ChangeEvent<HTMLInputElement>) => {
      if (field === 'name') {
        setName(e.target.value);
      } else {
        setJoinCode(e.target.value);
      }

      if (state === 'error') {
        setState('idle');
        setErrorMsg('');
      }
    };

  const isError = state === 'error';
  const isLoading = state === 'loading';

  const commonInputClasses = [
    'w-full h-[42px] bg-white/[0.05] rounded-[9px] px-3',
    'text-[13px] text-zinc-200 placeholder:text-zinc-700',
    'outline-none border transition-all duration-150',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    isError
      ? 'border-red-500/60 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
      : 'border-white/[0.1] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 focus:bg-violet-500/[0.07]',
  ].join(' ');

  return (
    <div className="min-h-screen bg-[#0f1117] flex items-center justify-center px-4">
      <div className="absolute top-4 right-4 z-10">
        <UserButton
          appearance={{
            elements: {
              avatarBox: 'w-8 h-8',
            },
          }}
        />
      </div>
      <div className="w-full max-w-[400px] bg-white/[0.03] border border-white/[0.08] rounded-2xl p-7">
        <div className="flex items-center gap-2.5 mb-8">
          <div className="w-7 h-7 bg-[#6366f1] rounded-lg flex items-center justify-center flex-shrink-0">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#c4b5fd"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <div>
            <p className="text-[13px] font-medium text-zinc-200 leading-tight">
              Meeting Room AI
            </p>
            <p className="text-[11px] text-zinc-600 mt-0.5">Workspace access</p>
          </div>
        </div>
        <h1 className="text-[20px] font-medium text-zinc-100 tracking-tight mb-1.5">
          Join your workspace
        </h1>
        <p className="text-[13px] text-zinc-500 mb-7 leading-relaxed">
          Enter your name and company ID to access the workspace
        </p>
        <label className="block text-[11px] font-medium text-zinc-500 uppercase tracking-widest mb-1.5">
          Name
        </label>
        <div className="mb-4">
          <input
            type="text"
            value={name}
            onChange={handleChange('name')}
            onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
            placeholder="Your full name"
            disabled={isLoading}
            className={commonInputClasses}
          />
        </div>
        <label className="block text-[11px] font-medium text-zinc-500 uppercase tracking-widest mb-1.5">
          Company ID
        </label>
        <div className="relative mb-1.5">
          <input
            type="text"
            value={joinCode}
            onChange={handleChange('joinCode')}
            onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
            placeholder="e.g. ACME-2024"
            disabled={isLoading}
            className={`${commonInputClasses} pr-10`}
          />
          <span
            className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${isError ? 'text-red-400' : 'text-zinc-600'}`}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
        </div>
        <p
          className={`flex items-center gap-1.5 text-[11px] mb-6 transition-colors ${isError ? 'text-red-400' : 'text-zinc-600'}`}
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {isError
            ? errorMsg
            : "Contact your admin if you don't have a company ID"}
        </p>
        <button
          onClick={handleJoin}
          disabled={isLoading}
          className={[
            'w-full h-[42px] rounded-[9px] text-[13px] font-medium',
            'flex items-center justify-center gap-2',
            'transition-all duration-150 active:scale-[0.98]',
            isLoading
              ? 'bg-violet-900/40 text-violet-600 cursor-not-allowed'
              : 'bg-violet-700 hover:bg-violet-600 text-violet-100 cursor-pointer',
          ].join(' ')}
        >
          {isLoading ? (
            <>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="animate-spin"
              >
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              Verifying...
            </>
          ) : (
            <>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
                <line x1="15" y1="12" x2="3" y2="12" />
              </svg>
              Join workspace
            </>
          )}
        </button>
        <div className="flex items-center gap-2.5 my-5">
          <div className="flex-1 h-px bg-white/[0.06]" />
          <span className="text-[11px] text-zinc-700">need help?</span>
          <div className="flex-1 h-px bg-white/[0.06]" />
        </div>
        <p className="text-center text-[12px] text-zinc-600">
          <a
            href="#"
            className="text-violet-400 hover:text-violet-300 transition-colors"
          >
            Contact support
          </a>
          <span className="mx-2 text-zinc-700">·</span>
          <a
            href="#"
            className="text-violet-400 hover:text-violet-300 transition-colors"
          >
            Request access
          </a>
        </p>
      </div>
    </div>
  );
}
