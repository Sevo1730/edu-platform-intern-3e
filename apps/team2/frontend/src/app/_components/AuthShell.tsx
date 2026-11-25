import Link from 'next/link';
import type { ReactNode } from 'react';

interface AuthShellProps {
  title: string;
  description: string;
  alternateLabel: string;
  alternateHref: string;
  children: ReactNode;
}

export default function AuthShell({
  title,
  description,
  alternateLabel,
  alternateHref,
  children,
}: AuthShellProps) {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(168,85,247,0.22),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.16),_transparent_28%)]" />

      <div className="relative mx-auto flex min-h-screen max-w-7xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full gap-8 overflow-hidden rounded-[32px] border border-purple-400/20 bg-slate-900/70 shadow-[0_30px_80px_rgba(15,23,42,0.65)] backdrop-blur-xl lg:grid-cols-[1.1fr_0.9fr]">
          <section className="flex flex-col justify-between border-b border-purple-400/15 p-8 sm:p-10 lg:border-b-0 lg:border-r">
            <div className="space-y-6">
              <div className="inline-flex w-fit items-center rounded-full border border-purple-400/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-200">
                Team 2 GameHub
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                  {title}
                </h1>
                <p className="max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                  {description}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Daily rhythm</p>
                  <p className="mt-2 text-lg font-medium text-white">
                    Games, XP, tasks, shop
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Boss tools</p>
                  <p className="mt-2 text-lg font-medium text-white">
                    Team activity and progress
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 text-sm text-slate-400">
              {alternateLabel}{' '}
              <Link
                href={alternateHref}
                className="font-medium text-purple-300 transition hover:text-purple-200"
              >
                Continue here
              </Link>
            </div>
          </section>

          <section className="flex items-center justify-center p-6 sm:p-10">
            <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-950/70 p-4 shadow-2xl sm:p-6">
              {children}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
