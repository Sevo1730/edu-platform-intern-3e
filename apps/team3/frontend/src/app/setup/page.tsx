'use client';

import { UserButton } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';

export default function SetupPage() {
  const router = useRouter();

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
      <div className="w-full max-w-[400px]">
        <div className="flex items-center gap-2.5 mb-10 justify-center">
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
          <p className="text-[13px] font-medium text-zinc-200 leading-tight">
            Meeting Room AI
          </p>
        </div>
        <h1 className="text-[22px] font-medium text-zinc-100 tracking-tight mb-2 text-center">
          How would you like to start?
        </h1>
        <p className="text-[13px] text-zinc-500 mb-8 leading-relaxed text-center">
          Set up a new workspace or join your team
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => router.push('/company-login')}
            className="group w-full bg-[#6366f1]/20 hover:bg-[#6366f1]/30 border border-[#6366f1]/30 hover:border-[#6366f1]/50 rounded-2xl p-5 flex items-center gap-4 transition-all duration-150 active:scale-[0.99] cursor-pointer text-left"
          >
            <div className="w-10 h-10 bg-[#6366f1] rounded-xl flex items-center justify-center flex-shrink-0">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#e0e7ff"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-[14px] font-medium text-indigo-200 mb-0.5">
                Company үүсгэх
              </p>
              <p className="text-[12px] text-indigo-400/70">
                Шинэ workspace болон admin эрх авах
              </p>
            </div>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="text-indigo-400 group-hover:translate-x-0.5 transition-transform"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
          <button
            onClick={() => router.push('/join_employee')}
            className="group w-full bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-white/[0.14] rounded-2xl p-5 flex items-center gap-4 transition-all duration-150 active:scale-[0.99] cursor-pointer text-left"
          >
            <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#a1a1aa"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-[14px] font-medium text-zinc-200 mb-0.5">
                Company-д нэгдэх
              </p>
              <p className="text-[12px] text-zinc-600">
                Company ID ашиглан багтаа нэгдэх
              </p>
            </div>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="text-zinc-600 group-hover:translate-x-0.5 transition-transform"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
