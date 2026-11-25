'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { Pencil, Search, Trash2 } from 'lucide-react';
import UpdateBooking from './UpdateBooking';

export type Booking = {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  room: {
    id: string;
    name: string;
  };
  employees: {
    id: string;
    name: string;
    email: string;
  }[];
};

type Room = {
  id: string;
  name: string;
};

type BookingStatus = 'UPCOMING' | 'ONGOING' | 'ENDED';

const STATUS_LABEL: Record<BookingStatus, string> = {
  UPCOMING: 'Upcoming',
  ONGOING: 'Ongoing',
  ENDED: 'Ended',
};

function getStatus(start: string, end: string): BookingStatus {
  const now = new Date();
  const s = new Date(start);
  const e = new Date(end);

  if (now < s) return 'UPCOMING';
  if (now > e) return 'ENDED';
  return 'ONGOING';
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString();
}

function formatTime(d: string) {
  return new Date(d).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function BookingsTab() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);

  const [search, setSearch] = useState('');
  const [roomFilter, setRoomFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [loading, setLoading] = useState(true);
  const [editBooking, setEditBooking] = useState<Booking | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bookings');
      const data = await res.json();
      setBookings(data ?? []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/rooms')
      .then((r) => r.json())
      .then((d) => setRooms(d.rooms ?? []))
      .catch(console.error);
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const dateOptions = useMemo(() => {
    return [
      ...new Set(
        bookings.map((b) => new Date(b.startDate).toISOString().slice(0, 10)),
      ),
    ];
  }, [bookings]);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const status = getStatus(b.startDate, b.endDate);

      return (
        b.title.toLowerCase().includes(search.toLowerCase()) &&
        (roomFilter === 'all' || b.room?.id === roomFilter) &&
        (statusFilter === 'all' || status === statusFilter) &&
        (dateFilter === 'all' ||
          new Date(b.startDate).toISOString().slice(0, 10) === dateFilter)
      );
    });
  }, [bookings, search, roomFilter, dateFilter, statusFilter]);

  const deleteBooking = async () => {
    if (!deleteId) return;

    try {
      setDeleting(true);

      const res = await fetch(`/api/bookings/${deleteId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error();

      setDeleteId(null);
      fetchBookings();
    } catch (err) {
      console.error(err);
      alert('Failed to delete booking');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-3 h-4 w-4 text-white/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking..."
            className="h-11 w-full rounded-2xl bg-white/5 pl-11 pr-4 text-white"
          />
        </div>

        <select
          value={roomFilter}
          onChange={(e) => setRoomFilter(e.target.value)}
          className="h-11 rounded-xl bg-white/5 px-3 text-white"
        >
          <option value="all">All Rooms</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="h-11 rounded-xl bg-white/5 px-3 text-white"
        >
          <option value="all">All Dates</option>
          {dateOptions.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-xl bg-white/5 px-3 text-white"
        >
          <option value="all">All Status</option>
          <option value="UPCOMING">Upcoming</option>
          <option value="ONGOING">Ongoing</option>
          <option value="ENDED">Ended</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10">
        <table className="w-full text-sm text-white">
          <thead>
            <tr className="border-b border-white/10 text-left">
              {[
                'Booking title',
                'Room name',
                'Attendees',
                'Date',
                'Time',
                'Status',
                'Action',
              ].map((h) => (
                <th key={h} className="px-5 py-4 text-sm font-bold text-white">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!loading &&
              filtered.map((b) => {
                const status = getStatus(b.startDate, b.endDate);

                return (
                  <tr key={b.id}>
                    <td className="p-4">{b.title}</td>
                    <td className="p-4">{b.room?.name}</td>
                    <td className="p-4">
                      {Array.isArray(b.employees) && b.employees.length > 0
                        ? b.employees
                            .map((emp: any) => emp.name || emp.email)
                            .join(', ')
                        : '-'}
                    </td>
                    <td className="p-4">{formatDate(b.startDate)}</td>
                    <td className="p-4">
                      {formatTime(b.startDate)} – {formatTime(b.endDate)}
                    </td>
                    <td className="p-4">
                      <span>{STATUS_LABEL[status]}</span>
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => setEditBooking(b)}>
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => setDeleteId(b.id)}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {editBooking && (
        <UpdateBooking
          booking={editBooking}
          onClose={() => setEditBooking(null)}
          onUpdated={() => {
            setEditBooking(null);
            fetchBookings();
          }}
        />
      )}

      {deleteId && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60">
          <div className="rounded-xl bg-[#1f2937] p-6 text-white">
            <p>Delete this booking?</p>
            <button onClick={() => setDeleteId(null)}>Cancel</button>
            <button onClick={deleteBooking} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
