'use client';

import { Booking } from './BookingsTab';
import { useEffect, useState } from 'react';
import { Clock, Users, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type Employee = {
  id: string;
  name: string;
  email: string;
};

type Props = {
  booking: Booking;
  onClose: () => void;
  onUpdated: () => void;
};

const inputCls = [
  'w-full rounded-2xl bg-[#1e293b] px-4 text-white',
  'placeholder:text-white/30 outline-none border border-transparent',
  'focus:border-[#5b3df5]/50',
].join(' ');

export default function UpdateBooking({ booking, onClose, onUpdated }: Props) {
  const [title, setTitle] = useState(booking.title);

  const [date, setDate] = useState(
    new Date(booking.startDate).toISOString().slice(0, 10),
  );
  const [startTime, setStartTime] = useState(
    new Date(booking.startDate).toISOString().slice(11, 16),
  );
  const [endTime, setEndTime] = useState(
    new Date(booking.endDate).toISOString().slice(11, 16),
  );

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // load all employees
  useEffect(() => {
    fetch('/api/employees')
      .then((r) => r.json())
      .then((d) => setEmployees(d.users ?? []));
  }, []);

  // 🔥 PRESELECT invited users
  useEffect(() => {
    setSelectedIds(booking.employees.map((e) => e.id));
  }, [booking]);

  const toggleEmployee = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  async function handleSave() {
    try {
      setLoading(true);
      setError(null);

      const startDate = new Date(`${date}T${startTime}`);
      const endDate = new Date(`${date}T${endTime}`);

      // 1. update booking
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, startDate, endDate }),
      });

      if (!res.ok) throw new Error();

      // 🔥 2. remove old participants
      await fetch(`/api/bookings/${booking.id}/notif`, {
        method: 'DELETE',
      });

      // 🔥 3. re-create participants (uses your existing POST)
      await fetch(`/api/bookings/${booking.id}/notif`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeIds: selectedIds,
        }),
      });

      onUpdated();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Failed to update booking');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-2xl rounded-3xl bg-[#0f1c2e] p-8 text-white space-y-5">
        {/* Header */}
        <div className="flex justify-between">
          <h2 className="text-xl font-bold">Edit Booking</h2>
          <button onClick={onClose}>
            <X />
          </button>
        </div>

        {/* Title */}
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={cn(inputCls, 'h-14')}
        />

        {/* Time */}
        <div className="flex gap-2 items-center">
          <Clock />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>

        {/* Participants */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Users />
            <span>Select Participants</span>
          </div>

          <div className="bg-[#1e293b] rounded-xl p-3 max-h-48 overflow-y-auto">
            {employees.map((emp) => (
              <label
                key={emp.id}
                className="flex justify-between p-2 hover:bg-white/5 rounded"
              >
                <div>
                  <p>{emp.name}</p>
                  <p className="text-xs text-white/50">{emp.email}</p>
                </div>

                <input
                  type="checkbox"
                  checked={selectedIds.includes(emp.id)}
                  onChange={() => toggleEmployee(emp.id)}
                />
              </label>
            ))}
          </div>
        </div>

        {error && <p className="text-red-400">{error}</p>}

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button onClick={onClose}>Cancel</button>
          <button onClick={handleSave}>{loading ? 'Saving...' : 'Save'}</button>
        </div>
      </div>
    </div>
  );
}
