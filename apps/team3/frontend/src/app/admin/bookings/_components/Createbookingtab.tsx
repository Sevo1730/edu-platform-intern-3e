'use client';

import { useState, useEffect } from 'react';
import { Building2, Users, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Room {
  id: string;
  name: string;
  capacity: number;
  is_active: boolean;
}

interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Booking {
  id: string;
  startDate: string;
  endDate: string;
}

type Props = {
  onSuccess?: () => void;
  onCancel?: () => void;
};

const inputCls = [
  'w-full rounded-2xl bg-[#1e293b] px-4 text-[16px] text-white',
  'placeholder:text-white/30 outline-none border border-transparent',
  'transition focus:border-[#5b3df5]/50',
].join(' ');

export default function CreateBookingTab({ onSuccess, onCancel }: Props) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [currentEmployeeId, setCurrentEmployeeId] = useState<string | null>(null);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);

  const [existingBookings, setExistingBookings] = useState<Booking[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState('');
  const [roomId, setRoomId] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetch('/api/me')
      .then((r) => r.json())
      .then((d) => setCurrentEmployeeId(d?.employee?.id ?? null))
      .catch(console.error);

    fetch('/api/rooms')
      .then((r) => r.json())
      .then((d) => {
        const allRooms = Array.isArray(d) ? d : d?.rooms || [];
        setRooms(allRooms.filter((room: Room) => room.is_active));
      })
      .catch(console.error);

    fetch('/api/employees')
      .then((r) => r.json())
      .then((d) => setEmployees(d.users ?? []))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!date) {
      setExistingBookings([]);
      return;
    }

    setLoadingSlots(true);

    fetch(`/api/bookings?date=${date}`)
      .then((res) => res.json())
      .then((data) => setExistingBookings(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoadingSlots(false));
  }, [date]);

  const filteredEmployees = employees.filter(
    (emp) => emp.id !== currentEmployeeId
  );

  const toggleEmployee = (employeeId: string) => {
    setSelectedEmployeeIds((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const reset = () => {
    setTitle('');
    setDate('');
    setStartTime('');
    setDuration('');
    setRoomId('');
    setNotes('');
    setSelectedEmployeeIds([]);
    setExistingBookings([]);
    setError(null);
  };

  const isOverlapping = (start: Date, end: Date) => {
    return existingBookings.some((b) => {
      const bStart = new Date(b.startDate);
      const bEnd = new Date(b.endDate);
      return start < bEnd && end > bStart;
    });
  };

  const generateSlots = () => {
    if (!date) return [];

    const slots: { time: string; status: 'past' | 'booked' | 'free' | 'selected' }[] = [];

    const [year, month, day] = date.split('-').map(Number);
    const workStart = new Date(year, month - 1, day, 9, 0);
    const workEnd = new Date(year, month - 1, day, 20, 0);
    const current = new Date(workStart);

    const now = new Date();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const selectedDate = new Date(year, month - 1, day);
    const isSameDay =
      now.getFullYear() === year &&
      now.getMonth() === month - 1 &&
      now.getDate() === day;

    const isPastDay = selectedDate < todayStart;
    const durationMinutes = duration ? Number(duration) * 60 : 15;

const selectedStart = startTime
  ? new Date(year, month - 1, day, ...startTime.split(':').map(Number))
  : null;

let selectedEnd: Date | null = null;

if (selectedStart) {
  selectedEnd = new Date(selectedStart);
  selectedEnd.setMinutes(selectedEnd.getMinutes() + durationMinutes);
}

while (current < workEnd) {
  const start = new Date(current);
  const end = new Date(start);
  end.setMinutes(end.getMinutes() + 15);

  const fullSlotEnd = new Date(start);
  fullSlotEnd.setMinutes(fullSlotEnd.getMinutes() + durationMinutes);

  const timeLabel = start.toTimeString().slice(0, 5);
  const isPastTime = isSameDay && start < now;
  const isBooked = isOverlapping(start, fullSlotEnd);

  const isInSelectedRange =
    selectedStart &&
    selectedEnd &&
    start >= selectedStart &&
    start < selectedEnd;

  let status: 'past' | 'booked' | 'free' | 'selected' = 'free';

  if (isPastDay) status = 'past';
  else if (isPastTime) status = 'past';
  else if (isBooked) status = 'booked';
  else if (isInSelectedRange) status = 'selected';

  if (fullSlotEnd > workEnd && status === 'free') {
    status = 'past';
  }

  slots.push({
    time: timeLabel,
    status,
  });

  current.setMinutes(current.getMinutes() + 15);
}

    return slots;
  };

  const handleSave = async () => {
    if (!title || !roomId || !date || !startTime || !duration) {
      setError('Please fill all required fields.');
      return;
    }

    if (selectedEmployeeIds.length === 0) {
      setError('Please select at least one employee.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [year, month, day] = date.split('-').map(Number);
      const [hours, minutes] = startTime.split(':').map(Number);

      const startDate = new Date(year, month - 1, day, hours, minutes);
      const endDate = new Date(startDate);
      endDate.setMinutes(endDate.getMinutes() + Number(duration) * 60);

      const workStart = new Date(year, month - 1, day, 9, 0);
      const workEnd = new Date(year, month - 1, day, 20, 0);

      if (startDate < workStart || endDate > workEnd) {
        setError('Booking must be within working hours (09:00 - 20:00)');
        return;
      }

      if (startDate < new Date()) {
        setError('Cannot book past time');
        return;
      }

      const hasConflict = existingBookings.some((b) => {
        const bStart = new Date(b.startDate);
        const bEnd = new Date(b.endDate);
        return startDate < bEnd && endDate > bStart;
      });

      if (hasConflict) {
        setError('⛔ Time slot already booked');
        return;
      }

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          room_id: roomId,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          description: notes || undefined,
        }),
      });

      const bookingData = await res.json();

      if (!res.ok) {
        throw new Error(bookingData.error ?? 'Failed to create booking');
      }

      const notifRes = await fetch(`/api/bookings/${bookingData.id}/notif`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeIds: selectedEmployeeIds,
        }),
      });

      const notifData = await notifRes.json();

      if (!notifRes.ok) {
        throw new Error(notifData.error ?? 'Failed to send notifications');
      }

      setSuccess(true);
      reset();
      onSuccess?.();

      setTimeout(() => setSuccess(false), 2000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const slots = generateSlots();

  return (
    <div className="mx-auto max-w-2xl">
  <div className="flex max-h-[85vh] flex-col overflow-hidden rounded-3xl bg-[#0f1c2e] shadow-2xl">
    <div className="flex-1 overflow-y-auto p-8 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">New Booking</h2>

        {onCancel && (
          <button
            onClick={onCancel}
            className="text-white/40 hover:text-white"
          >
            <X />
          </button>
        )}
      </div>

      <input
        placeholder="Booking title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className={cn(inputCls, 'h-14')}
      />

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-white">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={cn(inputCls, 'h-12')}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-white">
              Time
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className={cn(inputCls, 'h-12')}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-white">
            Duration (hours)
          </label>
          <select
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className={cn(inputCls, 'h-12')}
          >
            <option value="">Select duration</option>
            <option value="0.25">15 minutes</option>
            <option value="0.5">30 minutes</option>
            <option value="1">1 hour</option>
            <option value="1.5">1 hour 30 min</option>
            <option value="2">2 hours</option>
            <option value="2.5">2 hour 30 min</option>
            <option value="3">3 hours</option>
            <option value="3.5">3 hour 30 min</option>
            <option value="4">4 hours</option>
            <option value="4.5">4 hour 30 min</option>
            <option value="5">5 hours</option>
          </select>
        </div>

        {date && (
          <div className="flex max-h-[120px] flex-wrap gap-2 overflow-y-auto pr-1">
            {loadingSlots
              ? Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-8 w-[64px] rounded-full bg-white/10 animate-pulse"
                  />
                ))
              : slots.map((slot, i) => (
                  <button
                    key={i}
                    type="button"
                    disabled={slot.status !== 'free' && slot.status !== 'selected'}
                    onClick={() => setStartTime(slot.time)}
                    className={cn(
                      'min-w-[64px] rounded-full px-3 py-1 text-xs font-semibold text-white transition',
                      slot.status === 'selected' && 'bg-blue-600',
                      slot.status === 'free' && 'bg-green-500 hover:bg-green-600',
                      slot.status === 'booked' && 'bg-red-500 cursor-not-allowed',
                      slot.status === 'past' && 'bg-gray-400 cursor-not-allowed'
                    )}
                  >
                    {slot.time}
                  </button>
                ))}
          </div>
        )}
      </div>

      <div className="flex gap-3 items-center">
        <Building2 className="text-white/40" />

        <select
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          className={cn(inputCls, 'h-12')}
        >
          <option value="">Select a room</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} ({r.capacity})
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        <div className="flex gap-3 items-center">
          <Users className="text-white/40" />
          <p className="text-white font-medium">Select Employees</p>
        </div>

        <div className="rounded-2xl bg-[#1e293b] p-4 space-y-2 max-h-52 overflow-y-auto">
          {filteredEmployees.map((emp) => (
            <label
              key={emp.id}
              className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-white/5 cursor-pointer"
            >
              <div>
                <p className="text-white">{emp.name}</p>
                <p className="text-sm text-white/50">{emp.email}</p>
              </div>

              <input
                type="checkbox"
                checked={selectedEmployeeIds.includes(emp.id)}
                onChange={() => toggleEmployee(emp.id)}
                className="h-4 w-4"
              />
            </label>
          ))}

          {filteredEmployees.length === 0 && (
            <p className="text-sm text-white/50">No employees found.</p>
          )}
        </div>
      </div>

      <textarea
        placeholder="Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className={cn(inputCls, 'h-24')}
      />

      {error && <p className="text-rose-400">{error}</p>}
      {success && <p className="text-emerald-400">Created successfully!</p>}
    </div>

    <div className="sticky bottom-0 flex justify-end gap-3 border-t border-white/10 bg-[#0f1c2e] px-8 py-4">
      {onCancel && (
        <button
          onClick={onCancel}
          className="rounded-lg bg-gray-600 px-4 py-2"
        >
          Cancel
        </button>
      )}

      <button
        onClick={handleSave}
        disabled={loading}
        className="rounded-lg bg-white px-5 py-2 font-semibold text-black"
      >
        {loading ? 'Saving...' : 'Save'}
      </button>
    </div>
  </div>
</div>
  );
}