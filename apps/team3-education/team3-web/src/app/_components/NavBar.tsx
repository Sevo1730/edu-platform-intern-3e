'use client';

import { SignOutButton, useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, } from 'react';
import NeonChip from '../battle/_components/NeonChip';
import { useQuery } from '@apollo/client';
import { GET_USER } from '@/graphql/queries/get-user';
import { createPortal } from 'react-dom';

const rankConfig = [
  { min: 0, max: 999, name: 'rookie', avatar: '/avatars/rookie.png' },
  { min: 1000, max: 2499, name: 'warrior', avatar: '/avatars/warrior.png' },
  { min: 2500, max: 4999, name: 'expert', avatar: '/avatars/expert.png' },
  { min: 5000, max: 9999, name: 'epic', avatar: '/avatars/epic.png' },
  { min: 10000, max: Infinity, name: 'legend', avatar: '/avatars/legend.png' },
];

function getRankByXp(xp: number = 0) {
  return rankConfig.find((r) => xp >= r.min && xp <= r.max) || rankConfig[0];
}

const getAvatarById = (avatarId?: number | null) => {
  switch (avatarId) {
    case 1: return '/avatars/rookie.png';
    case 2: return '/avatars/warrior.png';
    case 3: return '/avatars/expert.png';
    case 4: return '/avatars/epic.png';
    case 5: return '/avatars/legend.png';
    default: return '/avatars/rookie.png';
  }
};

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Match', href: '/battle' },
  { name: 'Solo Play', href: '/solo-quiz' },
  { name: 'Logbook', href: '/logbook' },
  { name: 'Leaderboard', href: '/leaderboard' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { user: clerkUser } = useUser();

  const { data } = useQuery(GET_USER, {
    variables: { id: clerkUser?.id ?? '' },
    skip: !clerkUser?.id,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const user = data?.user;
  const rank = getRankByXp(user?.xp ?? 0);
  const avatarSrc = user?.avatarId ? getAvatarById(user.avatarId) : rank.avatar;

  const dropdown = profileOpen && mounted ? createPortal(
    <>
      <button
        type="button"
        onClick={() => setProfileOpen(false)}
        className="fixed inset-0 z-[99998] cursor-default"
        aria-label="Close"
      />
      <div className="fixed right-6 top-[68px] z-[99999] w-64 rounded-2xl border border-white/10 bg-[#09111f] p-4 shadow-[0_0_25px_rgba(94,246,255,.18)]">
        <div className="flex items-center gap-3 border-b border-white/10 pb-3">
          <img src={avatarSrc} className="h-12 w-12 rounded-full" alt="" />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white truncate">
              {user?.name || clerkUser?.username || clerkUser?.firstName || 'Player'}
            </div>
            <div className="text-xs text-white/45 truncate">
              {clerkUser?.primaryEmailAddress?.emailAddress}
            </div>
          </div>
        </div>

        <div className="mt-3 space-y-2">
          <div className="flex justify-between text-sm text-white/70">
            <span>XP</span>
            <span className="text-cyan-300">{user?.xp ?? 0}</span>
          </div>
          <div className="flex justify-between text-sm text-white/70">
            <span>Coins</span>
            <span className="text-yellow-300">{user?.coins ?? 0}</span>
          </div>
          <div className="flex justify-between text-sm text-white/70">
            <span>Rank</span>
            <span className="text-yellow-300">{user?.rank ?? 0}</span>
          </div>
        </div>

        <SignOutButton redirectUrl="/">
          <button className="mt-4 w-full flex h-9 items-center justify-center rounded-xl border border-red-400/20 bg-red-400/5 text-sm text-red-300 hover:bg-red-400/10 transition-all">
            Sign Out
          </button>
        </SignOutButton>
      </div>
    </>,
    document.body
  ) : null;

  return (
    <>
      <div className="h-16" aria-hidden="true" />

      <div className="fixed top-0 left-0 right-0 z-[9999] w-full border-b border-white/8 bg-[linear-gradient(rgba(255,255,255,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.03)_1px,transparent_1px)] bg-[size:20px_20px]">
        <div className="flex justify-between items-center h-16 px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <img src="./logo.png" className="h-12 w-12" alt="" />
              <div className="leading-tight">
                <div className="font-bold text-sm">Bunny Brawl</div>
                <div className="font-pixel-mini text-[8px] tracking-[.2em] text-(--text-mute)">
                  My little pony
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-6">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`
                      px-3 h-10 flex items-center rounded-xl text-sm font-medium transition-all
                      ${
                        active
                          ? 'text-cyan-300 border border-cyan-400/30 bg-cyan-400/5 shadow-[0_0_12px_rgba(0,255,255,0.25)]'
                          : 'text-white/60 hover:text-white/90'
                      }
                    `}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-4 h-full">
            <NeonChip color="gold">★ {user?.xp ?? 0} xp</NeonChip>

            <NeonChip color="gold">
              <div className="flex items-center gap-1">
                {user?.coins ?? 0}
                <img src="./coin.png" className="h-5 w-5" alt="" />
              </div>
            </NeonChip>

            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className="h-12 w-12 flex items-center justify-center rounded-full border border-white/10 shadow-[0_0_18px_rgba(94,246,255,.25)]"
            >
              <img src={avatarSrc} className="h-10 w-10" alt="" />
            </button>
          </div>
        </div>
      </div>

      {dropdown}
    </>
  );
}