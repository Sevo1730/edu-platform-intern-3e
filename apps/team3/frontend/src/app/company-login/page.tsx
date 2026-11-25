'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';

type State = 'idle' | 'loading' | 'error';

export default function CompanyCreate() {
  const [companyName, setCompanyName] = useState('');
  const [adminName, setAdminName] = useState('');
  const [state, setState] = useState<State>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleCreate = async () => {
    if (!companyName.trim()) {
      setErrorMsg('Company name is required');
      setState('error');
      return;
    }

    if (!adminName.trim()) {
      setErrorMsg('Admin name is required');
      setState('error');
      return;
    }

    setState('loading');
    setErrorMsg('');

    const res = await fetch('/api/companies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: companyName, adminName }),
    });

    if (res.ok) {
      router.push('/admin');
    } else {
      setErrorMsg('Failed to create company. Please try again.');
      setState('error');
    }
  };

  const isError = state === 'error';
  const isLoading = state === 'loading';

  const handleChange =
    (field: 'companyName' | 'adminName') =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (field === 'companyName') {
        setCompanyName(e.target.value);
      } else {
        setAdminName(e.target.value);
      }

      if (state === 'error') {
        setState('idle');
        setErrorMsg('');
      }
    };

  const inputClasses = [
    'w-full h-[42px] bg-white/[0.05] rounded-[9px] px-3',
    'text-[13px] text-zinc-200 placeholder:text-zinc-700',
    'outline-none border transition-all duration-150',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    isError
      ? 'border-red-500/60 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
      : 'border-white/[0.1] focus:border-[#6366f1] focus:ring-2 focus:ring-[#6366f1]/15 focus:bg-[#6366f1]/[0.07]',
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
              stroke="#e0e7ff"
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
            <p className="text-[11px] text-zinc-600 mt-0.5">Admin setup</p>
          </div>
        </div>
        <h1 className="text-[20px] font-medium text-zinc-100 tracking-tight mb-1.5">
          Create your company
        </h1>
        <p className="text-[13px] text-zinc-500 mb-7 leading-relaxed">
          Set up your workspace to start managing meeting rooms
        </p>
        <label className="block text-[11px] font-medium text-zinc-500 uppercase tracking-widest mb-1.5">
          Admin name
        </label>
        <div className="mb-4">
          <input
            type="text"
            value={adminName}
            onChange={handleChange('adminName')}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            placeholder="e.g. Bat-Erdene"
            disabled={isLoading}
            className={inputClasses}
          />
        </div>
        <label className="block text-[11px] font-medium text-zinc-500 uppercase tracking-widest mb-1.5">
          Company name
        </label>
        <div className="relative mb-1.5">
          <input
            type="text"
            value={companyName}
            onChange={handleChange('companyName')}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            placeholder="e.g. Acme Corporation"
            disabled={isLoading}
            className={`${inputClasses} pr-10`}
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
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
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
            : 'This will be your workspace name visible to all members'}
        </p>
        <button
          onClick={handleCreate}
          disabled={isLoading}
          className={[
            'w-full h-[42px] rounded-[9px] text-[13px] font-medium',
            'flex items-center justify-center gap-2',
            'transition-all duration-150 active:scale-[0.98]',
            isLoading
              ? 'bg-[#6366f1]/20 text-[#6366f1] cursor-not-allowed'
              : 'bg-[#6366f1] hover:bg-[#4f52d9] text-white cursor-pointer',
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
              Creating...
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
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Create company
            </>
          )}
        </button>
        <div className="flex items-center gap-2.5 my-5">
          <div className="flex-1 h-px bg-white/[0.06]" />
          <span className="text-[11px] text-zinc-700">already have one?</span>
          <div className="flex-1 h-px bg-white/[0.06]" />
        </div>
        <p className="text-center">
          <button
            onClick={() => router.push('/join_employee')}
            className="text-[#6366f1] hover:text-indigo-300 transition-colors inline-flex items-center gap-1.5 bg-transparent border-none cursor-pointer text-[12px] font-normal"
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
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            Join with company ID
          </button>
        </p>
      </div>
    </div>
  );
}
