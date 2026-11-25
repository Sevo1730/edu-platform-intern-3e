'use client';

import { motion } from 'motion/react';
import {
  X,
  Clock,
  TrendingUp,
  Keyboard,
  Users,
  Briefcase,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { EmployeeActivity } from '../types';

interface EmployeeActivityModalProps {
  employees: EmployeeActivity[];
  isOpen: boolean;
  onClose: () => void;
  isLoaded: boolean;
  inviteCode?: string | null;
  communityName?: string | null;
  role?: 'BOSS' | 'EMPLOYEE';
}

const gameLabels: Record<string, string> = {
  typeracer: 'TypeRacer',
  shooting: 'Space Shooter',
  racing: 'Running Man',
  relaxing: 'Pixelaxing',
};

const gameIcons: Record<string, string> = {
  typeracer: '⌨️',
  shooting: '🚀',
  racing: '🏎️',
  relaxing: '🧘',
};

function formatHours(hours: number) {
  const value = Math.round(hours * 10) / 10;
  return Number.isInteger(value) ? `${value}h` : `${value.toFixed(1)}h`;
}

function getMostPlayedGame(games: EmployeeActivity['games']) {
  const sorted = Object.entries(games).sort(([, a], [, b]) => b - a);
  const [game, hours] = sorted[0] ?? (['typeracer', 0] as const);
  return { game: game as keyof EmployeeActivity['games'], hours };
}

function getWorkloadClasses(label: string) {
  if (label === 'Overloaded') {
    return {
      badge: 'border-rose-400/30 bg-rose-500/10 text-rose-200',
      bar: 'from-rose-500 to-orange-400',
    };
  }

  if (label === 'Heavy') {
    return {
      badge: 'border-amber-400/30 bg-amber-500/10 text-amber-200',
      bar: 'from-amber-400 to-orange-400',
    };
  }

  if (label === 'Moderate') {
    return {
      badge: 'border-sky-400/30 bg-sky-500/10 text-sky-200',
      bar: 'from-sky-500 to-cyan-400',
    };
  }

  return {
    badge: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
    bar: 'from-emerald-500 to-lime-400',
  };
}

export default function EmployeeActivityModal({
  employees,
  isOpen,
  onClose,
  isLoaded,
  inviteCode,
  communityName,
  role,
}: EmployeeActivityModalProps) {
  const [resolvedInviteCode, setResolvedInviteCode] = useState(inviteCode ?? null);
  const [resolvedCommunityName, setResolvedCommunityName] = useState(
    communityName ?? null,
  );
  const [isGeneratingSpace, setIsGeneratingSpace] = useState(false);
  const [spaceError, setSpaceError] = useState('');

  const isBossView = role === 'BOSS';

  useEffect(() => {
    setResolvedInviteCode(inviteCode ?? null);
    setResolvedCommunityName(communityName ?? null);
  }, [communityName, inviteCode]);

  useEffect(() => {
    if (!isBossView || !isOpen || !isLoaded || resolvedInviteCode || isGeneratingSpace) {
      return;
    }

    let isCancelled = false;

    const ensureBossSpace = async () => {
      setIsGeneratingSpace(true);
      setSpaceError('');

      try {
        const response = await fetch('/api/onboarding', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'BOSS' }),
        });

        const data = await response.json();

        if (isCancelled) return;

        if (!response.ok) {
          setSpaceError(data?.error ?? 'Could not generate boss space');
          setIsGeneratingSpace(false);
          return;
        }

        setResolvedInviteCode(data?.communityInviteCode ?? null);
        setResolvedCommunityName(data?.communityName ?? null);
        setIsGeneratingSpace(false);
      } catch {
        if (isCancelled) return;
        setSpaceError('Could not generate boss space');
        setIsGeneratingSpace(false);
      }
    };

    void ensureBossSpace();

    return () => {
      isCancelled = true;
    };
  }, [isBossView, isGeneratingSpace, isLoaded, isOpen, resolvedInviteCode]);

  const sortedEmployees = useMemo(
    () => [...employees].sort((a, b) => b.totalTime - a.totalTime),
    [employees],
  );
  const topPlayer = sortedEmployees[0] ?? null;

  if (!isOpen) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed inset-4 z-50 flex flex-col overflow-hidden rounded-2xl border border-cyan-400/20 bg-slate-950 md:inset-8 lg:inset-12"
      >
        <div className="border-b border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.16),_transparent_38%),radial-gradient(circle_at_top_right,_rgba(168,85,247,0.16),_transparent_28%),linear-gradient(180deg,_rgba(15,23,42,0.96),_rgba(2,6,23,0.98))] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
                <TrendingUp className="h-6 w-6 text-cyan-300" />
                <span>{isBossView ? 'Admin Activity Panel' : 'Team Space'}</span>
              </h2>
              <p className="mt-2 max-w-3xl text-sm text-slate-300">
                {isBossView
                  ? 'Each community member appears as a single card with playtime, top teammate, Pixelaxing-based workload, and TypeRacer WPM.'
                  : 'Your account is connected to the following boss space.'}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {resolvedCommunityName && (
                  <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200">
                    Space: {resolvedCommunityName}
                  </div>
                )}
                {resolvedInviteCode && (
                  <div className="inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold tracking-[0.2em] text-cyan-100">
                    Invite Code: {resolvedInviteCode}
                  </div>
                )}
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.06, rotate: 90 }}
              whileTap={{ scale: 0.94 }}
              onClick={onClose}
              className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-400 transition-colors hover:text-white"
            >
              <X className="h-6 w-6" />
            </motion.button>
          </div>
        </div>

        {!isLoaded && (
          <div className="flex-1 animate-pulse space-y-5 p-6">
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 xl:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="mb-4 flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-slate-700" />
                    <div className="space-y-2">
                      <div className="h-4 w-36 rounded bg-slate-700" />
                      <div className="h-3 w-24 rounded bg-slate-700" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {Array.from({ length: 4 }).map((__, statIndex) => (
                      <div key={statIndex} className="h-20 rounded-xl bg-slate-800/80" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {isLoaded && isBossView && (
          <>
            <div className="border-b border-white/10 bg-slate-900/60 px-6 py-4 text-sm text-slate-300">
              Pixelaxing workload is an estimate based on how much recovery time a member spends in the relaxing game. More time there is treated as a signal of heavier work pressure.
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {sortedEmployees.length === 0 && (
                  <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-5">
                    <div className="text-sm uppercase tracking-[0.2em] text-cyan-100/80">
                      Space Ready
                    </div>
                    <div className="mt-3 text-2xl font-bold text-white">
                      {isGeneratingSpace ? 'Generating your boss space' : 'Your boss space is active'}
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-300">
                      {isGeneratingSpace
                        ? 'Please wait while we create a private space and generate the invite code.'
                        : 'Share the invite code above with employees. Once they sign up using that code, they will appear here as activity cards.'}
                    </p>
                    {spaceError && (
                      <div className="mt-4 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                        {spaceError}
                      </div>
                    )}
                  </div>
                )}

                {sortedEmployees.map((employee, index) => {
                  const mostPlayedGame = getMostPlayedGame(employee.games);
                  const isTopPlayer = topPlayer?.id === employee.id;
                  const workloadStyles = getWorkloadClasses(employee.workload.label);

                  return (
                    <motion.div
                      key={employee.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`rounded-2xl border bg-[linear-gradient(180deg,_rgba(15,23,42,0.94),_rgba(2,6,23,0.98))] p-4 shadow-[0_14px_40px_rgba(2,6,23,0.32)] ${
                        isTopPlayer
                          ? 'border-amber-400/40'
                          : 'border-white/10'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                            {employee.avatarImage ? (
                              <img
                                src={employee.avatarImage}
                                alt={employee.username}
                                className="h-10 w-10 object-contain"
                                style={{ imageRendering: 'pixelated' }}
                              />
                            ) : (
                              <div className="text-3xl">{employee.avatar}</div>
                            )}
                            {isTopPlayer && (
                              <div className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-xs shadow-lg">
                                👑
                              </div>
                            )}
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-lg font-bold leading-none text-white">{employee.username}</h3>
                              {isTopPlayer && (
                                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-100">
                                  Top Player
                                </span>
                              )}
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-slate-300">
                                <Briefcase className="h-3 w-3" />
                                {employee.position ?? 'Employee'}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-slate-300">
                                <Clock className="h-3 w-3" />
                                {employee.lastActive}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-3 py-2 text-right">
                          <div className="text-[10px] uppercase tracking-[0.18em] text-cyan-100/70">
                            Playtime
                          </div>
                          <div className="mt-0.5 text-2xl font-bold leading-none text-white">
                            {formatHours(employee.totalTime)}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                                Most Played
                              </div>
                              <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-white">
                                <span>{gameIcons[mostPlayedGame.game]}</span>
                                <span>{gameLabels[mostPlayedGame.game]}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold text-cyan-200">
                                {formatHours(mostPlayedGame.hours)}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                            TypeRacer
                          </div>
                          <div className="mt-1 flex items-end justify-between gap-2">
                            <div className="flex items-center gap-2 text-white">
                              <Keyboard className="h-4 w-4 text-emerald-300" />
                              <span className="text-2xl font-bold leading-none">
                                {employee.typeracerWpm || '-'}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400">WPM</div>
                          </div>
                        </div>

                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                            Most With
                          </div>
                          {employee.mostPlayedWith ? (
                            <div className="mt-1">
                              <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                                <Users className="h-4 w-4 text-violet-300" />
                                <span>{employee.mostPlayedWith.username}</span>
                              </div>
                              <div className="mt-0.5 text-[11px] text-slate-400">
                                {employee.mostPlayedWith.count} games
                              </div>
                            </div>
                          ) : (
                            <div className="mt-1 text-[11px] text-slate-400">
                              No matchup data
                            </div>
                          )}
                        </div>

                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                            Pixelaxing
                          </div>
                          <div className="mt-1 flex items-end justify-between gap-2">
                            <div className="flex items-center gap-2 text-white">
                              <span className="text-lg">🧘</span>
                              <span className="text-2xl font-bold leading-none">
                                {formatHours(employee.pixelaxingHours)}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {employee.workload.label}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 rounded-xl border border-white/10 bg-slate-900/80 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                              Workload
                            </div>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${workloadStyles.badge}`}
                              >
                                {employee.workload.label}
                              </span>
                              <span className="text-xs text-slate-300">
                                {employee.workload.score}/100
                              </span>
                            </div>
                          </div>
                          <div className="text-right text-[11px] text-slate-400">
                            Based on {formatHours(employee.pixelaxingHours)}
                          </div>
                        </div>

                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${employee.workload.score}%` }}
                            transition={{ duration: 0.8, delay: index * 0.05 }}
                            className={`h-full rounded-full bg-gradient-to-r ${workloadStyles.bar}`}
                          />
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="mb-2 flex items-center justify-between">
                          <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                            Time Breakdown
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {Object.entries(employee.games).map(([game, hours]) => {
                            const gameKey = game as keyof EmployeeActivity['games'];
                            const percentage =
                              employee.totalTime > 0 ? (hours / employee.totalTime) * 100 : 0;

                            return (
                              <div key={gameKey} className="rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-2">
                                <div className="mb-1 flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-1.5 text-slate-300">
                                    <span>{gameIcons[gameKey]}</span>
                                    <span>{gameLabels[gameKey]}</span>
                                  </div>
                                  <span className="font-semibold text-white/90">
                                    {formatHours(hours)}
                                  </span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${percentage}%` }}
                                    transition={{ duration: 0.8, delay: index * 0.05 }}
                                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500"
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {isLoaded && !isBossView && (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-5">
              <div className="text-sm uppercase tracking-[0.2em] text-cyan-100/80">
                Joined Space
              </div>
              <div className="mt-3 text-2xl font-bold text-white">
                {resolvedCommunityName ?? 'Boss Space'}
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Your employee account is now connected to this boss space. Tasks,
                progress, and shared activity in your account belong to this
                community.
              </p>
              {resolvedInviteCode && (
                <div className="mt-4 rounded-xl border border-white/10 bg-slate-900/50 px-4 py-3">
                  <div className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    Connected Invite Code
                  </div>
                  <div className="mt-1 text-lg font-bold tracking-[0.24em] text-white">
                    {resolvedInviteCode}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </>
  );
}
