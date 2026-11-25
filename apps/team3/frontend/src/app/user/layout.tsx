'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';
import { useEffect, useState } from 'react';
import { LayoutDashboard, CalendarDays, Mic } from 'lucide-react';
import { NotificationBell } from './_components/notification-bell';

const menuItems = [
  {
    label: 'Dashboard',
    href: '/user',
    icon: LayoutDashboard,
  },
  {
    label: 'Room Booking',
    href: '/user/bookings',
    icon: CalendarDays,
  },
  {
    label: 'Voice Notes',
    href: '/user/test',
    icon: Mic,
  },
];

type MeResponse = {
  employee: {
    id: string;
    company_id: string;
  };
  totalUsers: number;
};

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [me, setMe] = useState<MeResponse | null>(null);

  useEffect(() => {
    async function loadMe() {
      try {
        const res = await fetch('/api/me', { cache: 'no-store' });

        if (!res.ok) return;

        const data = await res.json();
        setMe(data);
      } catch (error) {
        console.error('Failed to load /api/me', error);
      }
    }

    loadMe();
  }, []);

  return (
    <div className="min-h-screen bg-[#071734] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-[335px] shrink-0 border-r border-white/10 bg-[#1c2b45] lg:flex lg:flex-col">
          <div className="flex h-[84px] items-center border-b border-white/10 px-8">
            <div>
              <h1 className="text-[24px] font-bold tracking-[-0.02em] text-white">
                Meeting Room AI
              </h1>
              <p className="mt-1 text-[15px] text-[#a7b3c9]">
                Smart Workplace Assistant
              </p>
            </div>
          </div>

          <div className="flex-1 px-5 py-5">
            <nav className="space-y-3">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === '/user'
                    ? pathname === '/user'
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex items-center gap-4 rounded-3xl px-6 py-5 text-[17px] font-semibold transition ${
                      isActive
                        ? 'bg-[#3a4a66] text-white'
                        : 'text-[#d7deeb] hover:bg-white/5'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="relative flex h-[84px] items-center justify-end gap-4 border-b border-white/10 bg-[#1c2b45] px-8">
            {me?.employee ? (
              <NotificationBell
                companyId={me.employee.company_id}
                employeeId={me.employee.id}
              />
            ) : (
              <div className="h-10 w-10 rounded-xl border border-white/10 bg-white/5" />
            )}

            <UserButton
              appearance={{
                elements: {
                  avatarBox: 'h-10 w-10',
                },
              }}
            />
          </header>

          <main className="flex-1 bg-[#071734] px-10 py-10">{children}</main>
        </div>
      </div>
    </div>
  );
}
