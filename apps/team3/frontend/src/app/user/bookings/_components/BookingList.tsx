'use client';

import { Clock, MapPin, Pencil, Trash2 } from 'lucide-react';
import { Booking } from './types';
import { useState } from 'react';

type Props = {
  booking: Booking;
  myId: string | null;
  onCancel: () => Promise<void> | void;
  onEdit: (booking: Booking) => void;
};

export function BookingList({ booking, myId, onCancel, onEdit }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const isMine = booking.employee?.id === myId;

  const handleCancel = async () => {
    try {
      setLoading(true);

      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        alert('Cancel failed');
        return;
      }

      await onCancel();
      setOpen(false);
    } catch (err) {
      console.error(err);
      alert('Error cancelling booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex justify-between items-center border border-slate-700 rounded-lg p-4 mb-3 bg-slate-900">
        <div>
          <p className="text-white font-medium">{booking.title}</p>

          <p className="text-slate-400 text-sm">
            Organized by {booking.employee?.name || 'You'}
          </p>
        </div>

        <div className="flex items-center gap-5">
          <span className="text-slate-400 flex items-center gap-2 text-sm">
            <Clock size={16} />
            {new Date(booking.startDate).toLocaleTimeString()} -{' '}
            {new Date(booking.endDate).toLocaleTimeString()}
          </span>

          <span className="text-slate-400 text-sm flex items-center gap-2">
            <MapPin size={16} />
            {booking.room?.name || 'Room'}
          </span>

          {isMine && (
            <button
              onClick={() => onEdit(booking)}
              className="bg-red-500 px-3 py-2 rounded-md text-white"
            >
              <Pencil size={16} color="white" strokeWidth={2} />
            </button>
          )}

          {isMine && (
            <button
              onClick={() => setOpen(true)}
              className="flex items-center gap-1 px-3 py-2 rounded-md text-white bg-red-500 hover:bg-red-600"
            >
              <Trash2 size={16} color="white" />
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-[360px]">
            <h3 className="text-black font-semibold mb-2">Cancel booking?</h3>

            <p className="text-gray-600 mb-4">
              "{booking.title}" booking-ийг цуцлах уу?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setOpen(false)}
                className="px-4 py-2 text-black border border-gray-600 rounded-md"
              >
                Close
              </button>

              <button
                onClick={handleCancel}
                disabled={loading}
                className={`px-4 py-2 rounded-md text-white ${
                  loading ? 'bg-gray-400' : 'bg-red-500'
                }`}
              >
                {loading ? 'Cancelling...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
