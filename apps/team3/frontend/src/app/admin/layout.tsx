'use client';

import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  DoorOpen,
  CalendarDays,
  Users,
  Mic,
  Search,
} from 'lucide-react';
import { NotificationBell } from './_components/notification-bell';
import { EmployeeButton } from './_components/EmployeeButton';

const menuItems = [
  {
    label: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
  },
  {
    label: 'Rooms',
    href: '/admin/rooms',
    icon: DoorOpen,
  },
  {
    label: 'Bookings',
    href: '/admin/bookings',
    icon: CalendarDays,
  },
  {
    label: 'Users',
    href: '/admin/users',
    icon: Users,
  },
  {
    label: 'Voice Notes',
    href: '/admin/test',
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

export default function AdminLayout({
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
    <div className="min-h-screen bg-[#081427] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-[320px] shrink-0 border-r border-white/10 bg-[#182742] lg:flex lg:flex-col">
          <div className="flex h-[88px] items-center border-b border-white/10 px-8">
            <div>
              <h1 className="text-[20px] font-bold leading-tight text-white">
                Meeting Room AI
              </h1>
              <p className="mt-1 text-sm text-white/60">Admin Dashboard</p>
            </div>
          </div>

          <div className="flex-1 px-4 py-6">
            <nav className="space-y-2">
              {menuItems.map((item) => {
                const isActive =
                  item.href === '/admin'
                    ? pathname === '/admin'
                    : pathname.startsWith(item.href);

                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-4 rounded-2xl px-5 py-4 text-[17px] font-semibold transition ${
                      isActive
                        ? 'bg-[#5b3df5] text-white shadow-[0_10px_30px_rgba(91,61,245,0.35)]'
                        : 'text-white/80 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[88px] items-center justify-between border-b border-white/10 bg-[#182742] px-6 lg:px-10">
            <div className="flex w-full max-w-[620px] items-center rounded-2xl border border-white/10 bg-white/5 px-5 py-3.5">
              <Search className="mr-3 h-5 w-5 shrink-0 text-white/45" />
              <input
                type="text"
                placeholder="Search rooms, bookings, users..."
                className="w-full bg-transparent text-[16px] text-white placeholder:text-white/45 outline-none"
              />
            </div>

            <div className="ml-6 flex items-center gap-4">
              <EmployeeButton />

              {me?.employee ? (
                <NotificationBell
                  companyId={me.employee.company_id}
                  employeeId={me.employee.id}
                />
              ) : (
                <div className="h-10 w-10 rounded-xl border border-white/10 bg-white/5" />
              )}

              <div className="hidden h-10 w-px bg-white/10 md:block" />

              <UserButton
                appearance={{
                  elements: {
                    avatarBox: 'h-11 w-11',
                  },
                }}
              />
            </div>
          </header>

          <main className="flex-1 px-6 py-8 lg:px-10">{children}</main>
        </div>
      </div>
    </div>
  );
}
