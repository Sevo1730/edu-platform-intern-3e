'use client';

import { useEffect, useState } from 'react';

import { Booking, Room } from './types';

type Props = {
  room: Room;
  open: boolean;
  onClose: () => void;
  onBooked: () => void;
  booking?: Booking;
};

export function BookRoomDialog({
  room,
  open,
  booking,
  onClose,
  onBooked,
}: Props) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [existingBookings, setExistingBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState<any[]>([]);
  const [currentEmployeeId, setCurrentEmployeeId] = useState<string | null>(
    null,
  );
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  useEffect(() => {
    fetch('/api/me')
      .then((res) => res.json())
      .then((data) => setCurrentEmployeeId(data?.employee?.id ?? null))
      .catch(console.error);
    fetch('/api/employees')
      .then((res) => res.json())
      .then((data) => setEmployees(data.users ?? []))
      .catch(console.error);
  }, []);
  const filteredEmployees = employees.filter(
    (emp) => emp.id !== currentEmployeeId,
  );
  const toggleEmployee = (id: string) => {
    setSelectedEmployeeIds((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id],
    );
  };
  useEffect(() => {
    if (!date) return;
    setLoadingSlots(true);
    fetch(`/api/bookings?date=${date}`)
      .then((res) => res.json())
      .then((data) => setExistingBookings(data))
      .catch(console.error)
      .finally(() => setLoadingSlots(false));
  }, [date]);
  useEffect(() => {
    if (!open) return;
    if (booking) {
      setTitle(booking.title);
      const start = new Date(booking.startDate);
      setDate(start.toISOString().split('T')[0]);
      setTime(start.toTimeString().slice(0, 5));
      const duration =
        (new Date(booking.endDate).getTime() - start.getTime()) / 3600000;
      setDuration(String(duration));
      if (booking.employees) {
        setSelectedEmployeeIds(booking.employees.map((e: any) => e.id));
      }
    } else {
      setTitle('');
      setDate('');
      setTime('');
      setDuration('');
      setNotes('');
      setSelectedEmployeeIds([]);
    }
  }, [booking, open]);
  if (!open) return null;
  const handleConfirm = async () => {
    if (!date || !time || !duration) {
      alert('Date, time, duration required');
      return;
    }
    if (selectedEmployeeIds.length === 0) {
      alert('Please select at least one employee');
      return;
    }
    setLoading(true);
    try {
      const [year, month, day] = date.split('-').map(Number);
      const [hours, minutes] = time.split(':').map(Number);
      const startDate = new Date(year, month - 1, day, hours, minutes);
      const durationMinutes = Number(duration) * 60;
      const endDate = new Date(startDate);
      endDate.setMinutes(endDate.getMinutes() + durationMinutes);
      const workStart = new Date(year, month - 1, day, 9, 0);
      const workEnd = new Date(year, month - 1, day, 20, 0);
      if (startDate < workStart || endDate > workEnd) {
        alert('Booking must be within working hours (09:00 - 20:00)');
        return;
      }
      const hasConflict = existingBookings.some((b) => {
        const bStart = new Date(b.startDate);
        const bEnd = new Date(b.endDate);
        return startDate < bEnd && endDate > bStart;
      });
      if (hasConflict) {
        alert('⛔ Time slot already booked');
        return;
      }
      const roomId = room?.id || booking?.room?.id;
      if (!roomId) {
        alert('Room not found');
        return;
      }
      const res = await fetch(
        booking ? `/api/bookings/${booking.id}` : '/api/bookings',
        {
          method: booking ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            description: notes,
            startDate,
            endDate,
            room_id: roomId,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Booking failed');
        return;
      }
      if (!booking && selectedEmployeeIds.length > 0) {
        const notifRes = await fetch(`/api/bookings/${data.id}/notif`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            employeeIds: selectedEmployeeIds,
          }),
        });
        const notifData = await notifRes.json();
        if (!notifRes.ok) {
          alert(notifData.error || 'Failed to send notifications');
          return;
        }
      }
      await onBooked();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Booking failed');
    } finally {
      setLoading(false);
    }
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
    const slots = [];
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
    const selectedStart = time
      ? new Date(year, month - 1, day, ...time.split(':').map(Number))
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
      const isPastTime = isSameDay && start < now;
      const isBooked = isOverlapping(start, end);
      const isInSelectedRange =
        selectedStart &&
        selectedEnd &&
        start >= selectedStart &&
        start < selectedEnd;
      let status: 'past' | 'booked' | 'free' | 'preview' = 'free';
      if (isPastDay) status = 'past';
      else if (isPastTime) status = 'past';
      else if (isBooked) status = 'booked';
      else if (isInSelectedRange) status = 'preview';
      slots.push({
        time: start.toTimeString().slice(0, 5),
        status,
      });
      current.setMinutes(current.getMinutes() + 15);
    }
    return slots;
  };
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 overflow-scroll">
      <div className="bg-white w-[460px] rounded-xl p-6">
        <h2 className="text-black font-semibold text-lg mb-1">
          Book {room?.name || 'Room'}
        </h2>
        <p className="text-gray-500 text-sm mb-2">
          Fill in the details to book this meeting room.
        </p>
        <div className="space-y-2">
          <div>
            <label className="text-black font-medium text-sm">
              Meeting title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#F3F3F5] text-black rounded-md p-2 mt-1 placeholder:text-gray-400"
              placeholder="Enter meeting title"
            />
          </div>
          <div className="flex gap-3 w-full">
            <div className="flex flex-col w-full">
              <label className="text-black font-medium text-sm">Date</label>
              <input
                value={date}
                onChange={(e) => setDate(e.target.value)}
                type="date"
                className="bg-[#F3F3F5] text-black rounded-md p-2 mt-1"
              />
            </div>
            <div className="flex flex-col w-full">
              <label className="text-black font-medium text-sm">Time</label>
              <input
                value={time}
                onChange={(e) => setTime(e.target.value)}
                type="time"
                className="bg-[#F3F3F5] text-black rounded-md p-2 mt-1"
              />
            </div>
          </div>
          <div>
            <label className="text-black font-medium text-sm">
              Duration (hours)
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full bg-[#F3F3F5] p-2 text-black rounded-md mt-1"
            >
              <option value="" disabled>
                Select duration
              </option>
              <option value="0.25">15 minutes</option>
              <option value="0.5">30 minutes</option>
              <option value="1">1 hour</option>
              <option value="1.5">1 hour 30 min</option>
              <option value="2">2 hours</option>
              <option value="2.5">2 hour 30 minutes</option>
              <option value="3">3 hours</option>
              <option value="3.5">3 hour 30 minutes</option>
              <option value="4">4 hours</option>
              <option value="4.5">4 hour 30 minutes</option>
              <option value="5">5 hours</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-2 mt-3 max-h-[100px] overflow-y-auto">
            {loadingSlots
              ? Array.from({ length: 36 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-4 w-[70px] rounded-full bg-gray-300 animate-pulse"
                  />
                ))
              : generateSlots().map((slot, i) => (
                  <button
                    key={i}
                    disabled={slot.status !== 'free'}
                    onClick={() => setTime(slot.time)}
                    className={`px-3 rounded text-xs font-semibold ${
                      slot.status === 'free'
                        ? time === slot.time
                          ? 'bg-blue-600 text-white'
                          : 'bg-green-500 text-white'
                        : slot.status === 'booked'
                          ? 'bg-red-500 text-white'
                          : slot.status === 'past'
                            ? 'bg-gray-300 text-white'
                            : slot.status === 'preview'
                              ? 'bg-gray-700 text-white'
                              : 'bg-green-500 text-white'
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
          </div>
          <div>
            <label className="text-black font-medium text-sm">
              Select employees
            </label>

            <div className="bg-[#F3F3F5] rounded-md p-2 mt-1 max-h-40 overflow-y-auto space-y-1">
              {filteredEmployees.map((emp) => (
                <label
                  key={emp.id}
                  className="flex items-center justify-between px-2 py-1 rounded hover:bg-gray-200 cursor-pointer"
                >
                  <span className="text-black text-sm">{emp.name}</span>

                  <input
                    type="checkbox"
                    checked={selectedEmployeeIds.includes(emp.id)}
                    onChange={() => toggleEmployee(emp.id)}
                  />
                </label>
              ))}

              {filteredEmployees.length === 0 && (
                <p className="text-sm text-gray-400">No employees</p>
              )}
            </div>
          </div>

          <div>
            <label className="text-black font-medium text-sm">
              Notes (optional)
            </label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full text-black bg-[#F3F3F5] rounded-md p-2 mt-1"
              placeholder="Add any additional details"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-4">
          <button
            className="px-2 py-1 text-gray-400 border border-gray-300 rounded-md hover:bg-gray-100"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            onClick={handleConfirm}
            disabled={loading}
            className={`px-4 py-1 rounded-md text-white ${
              loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading
              ? booking
                ? 'Updating...'
                : 'Booking...'
              : 'Confirm booking'}
          </button>
        </div>
      </div>
    </div>
  );
}
