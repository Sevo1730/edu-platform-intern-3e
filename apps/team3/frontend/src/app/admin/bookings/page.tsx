'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { CalendarCheck, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

import { BookingsTab, CreateBookingTab } from './_components';

type TabId = 'bookings';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'bookings', label: 'Bookings', icon: <CalendarCheck size={16} /> },
];

type Booking = {
  id: string;
  startDate: string;
  endDate: string;
};

function StatCard({
  label,
  value,
  loading,
}: {
  label: string;
  value: number;
  loading: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-5">
      <p className="text-[13px] font-medium text-white/50">{label}</p>

      {loading ? (
        <div className="mt-2 h-9 w-12 animate-pulse rounded-lg bg-white/10" />
      ) : (
        <p className="mt-1 text-[32px] font-bold text-white">{value}</p>
      )}
    </div>
  );
}

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>('bookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const [isCreating, setIsCreating] = useState(false);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bookings');
      if (!res.ok) return;

      const data = await res.json();
      setBookings(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const stats = useMemo(() => {
    const now = new Date();

    const total = bookings.length;

    const today = bookings.filter((b) => {
      const d = new Date(b.startDate);
      return d.toDateString() === now.toDateString();
    }).length;

    const ongoing = bookings.filter((b) => {
      const start = new Date(b.startDate);
      const end = new Date(b.endDate);
      return start <= now && end >= now;
    }).length;

    const upcoming = bookings.filter((b) => {
      const start = new Date(b.startDate);
      return start > now;
    }).length;

    return { total, today, ongoing, upcoming };
  }, [bookings]);

  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <p className="text-[14px] text-white/50">
          Manage and track all meeting room bookings
        </p>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchBookings}
            className="text-[13px] text-white/30 hover:text-white/60"
          >
            Refresh stats
          </button>

          <button
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 rounded-xl bg-[#5b3df5] px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus size={16} />
            Create Booking
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Bookings"
          value={stats.total}
          loading={loading}
        />
        <StatCard label="Today" value={stats.today} loading={loading} />
        <StatCard label="Ongoing" value={stats.ongoing} loading={loading} />
        <StatCard label="Upcoming" value={stats.upcoming} loading={loading} />
      </div>

      <div>
        <div className="flex gap-1 rounded-2xl border border-white/10 bg-white/5 p-1.5">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold',
                activeTab === tab.id
                  ? 'bg-[#5b3df5] text-white'
                  : 'text-white/50 hover:text-white/80',
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-5">
          {activeTab === 'bookings' && <BookingsTab />}
        </div>
      </div>

      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-lg rounded-2xl bg-[#1f2937] p-6">
            <CreateBookingTab
              onSuccess={() => {
                fetchBookings();
                setIsCreating(false);
              }}
            />
            <button
              onClick={() => setIsCreating(false)}
              className="mt-4 w-full rounded-lg bg-gray-600 py-2 text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
