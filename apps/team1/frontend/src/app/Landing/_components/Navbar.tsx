'use client';

import { FileText, Menu, X } from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { useState } from 'react';

const navItems = [
  { label: 'Боломжууд', href: '#features' },
  { label: 'Хэрхэн ажилладаг', href: '#how-it-works' },
  { label: 'Үнэ', href: '#pricing' },
];

export const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isSignedIn } = useUser();

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-500 shadow-sm">
            <FileText className="h-4 w-4 text-white" />
          </div>
          <span className="text-[18px] font-semibold tracking-tight text-slate-900">
            E-Contract
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="group relative text-sm font-medium text-slate-500 transition hover:text-emerald-600"
            >
              {item.label}
              <span className="absolute left-0 -bottom-1 h-[2px] w-0 bg-emerald-500 transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isSignedIn ? (
            <Link
              href="/Dashboard"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-600 hover:shadow-md"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/Auth/signin">
                <button className="text-sm font-semibold text-slate-900 transition hover:text-emerald-600">
                  Нэвтрэх
                </button>
              </Link>

              <Link href="/Auth/signup">
                <button className="inline-flex h-10 items-center justify-center rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-600 hover:shadow-md">
                  Бүртгүүлэх
                </button>
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="space-y-3">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="block text-sm font-medium text-slate-600"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </a>
            ))}

            <div className="flex gap-3 pt-2">
              {isSignedIn ? (
                <Link
                  href="/Dashboard"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
                  onClick={() => setMobileOpen(false)}
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/Auth/signin">
                    <button className="text-sm font-semibold text-slate-900 transition hover:text-emerald-600">
                      Нэвтрэх
                    </button>
                  </Link>

                  <Link href="/Auth/signup">
                    <button className="inline-flex h-10 items-center justify-center rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-600 hover:shadow-md">
                      Бүртгүүлэх
                    </button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
