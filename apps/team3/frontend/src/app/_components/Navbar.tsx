'use client';

import { SignInButton, SignUpButton } from '@clerk/nextjs';

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-10 h-16 bg-[#05080f]/70 backdrop-blur-md border-b border-white/[0.06]">
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <span className="h-2 w-2 rounded-full bg-[#6c5ce7] shadow-[0_0_8px_#6c5ce7] animate-pulse" />
        <span className="font-display text-[15px] font-bold tracking-[-0.3px] text-white">
          Meeting Room AI
        </span>
      </div>

      {/* Right side buttons */}
      <div className="flex items-center gap-3">
        <SignInButton>
          <button className="px-5 py-2 rounded-xl text-[13px] font-medium text-white/60 border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm transition-all duration-200 hover:text-white hover:border-white/20 hover:bg-white/[0.06]">
            Нэвтрэх
          </button>
        </SignInButton>

        <SignUpButton>
          <button className="px-5 py-2 rounded-xl text-[13px] font-medium text-white bg-[#6c5ce7] shadow-[0_0_20px_rgba(108,92,231,0.35)] transition-all duration-200 hover:bg-[#8b7ff5] hover:shadow-[0_0_30px_rgba(108,92,231,0.5)] hover:-translate-y-0.5">
            Бүртгүүлэх
          </button>
        </SignUpButton>
      </div>
    </nav>
  );
}