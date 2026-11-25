'use client';

import { Users } from 'lucide-react';
import { Room } from './types';

type Props = {
  room: Room;
  onBook: (room: Room) => void;
};

export function RoomCard({ room, onBook }: Props) {
  const current = room.current as { startDate: string; endDate: string } | null;

  const now = new Date();
  // const hour = now.getHours();

  // const isWorking = hour >= 9 && hour < 18;
  const isActive = room.is_active;
  const isAvailable = room.available && isActive;

  const canBook = isAvailable && isActive;
  const currentMeeting =
    current &&
    new Date(current.startDate) <= now &&
    new Date(current.endDate) > now
      ? current
      : null;

  return (
    <div className="bg-[#1e293b] rounded-2xl p-6 text-white">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-semibold">{room.name}</h2>
        <span
          className={`text-xs px-3 py-1 rounded-full ${
            !isActive
              ? 'bg-gray-500'
              : isAvailable
                ? 'bg-green-500'
                : 'bg-red-500'
          }`}
        >
          {!isActive ? 'inactive' : isAvailable ? 'available' : 'occupied'}
        </span>
      </div>

      <p className="flex gap-2 items-center text-gray-400 text-sm mb-3">
        <Users size={16} />
        Up to {room.capacity} people
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {(room.equipment || []).map((item, i) => (
          <span key={i} className="text-xs bg-gray-700 px-2 py-1 rounded-md">
            {item}
          </span>
        ))}
      </div>

      <p className="text-sm py-2 text-gray-400">
        Current:{' '}
        {currentMeeting
          ? `${new Date(currentMeeting.startDate).toLocaleTimeString()} - ${new Date(
              currentMeeting.endDate,
            ).toLocaleTimeString()}`
          : 'Available'}
      </p>

      <div className="py-6">
        <button
          onClick={() => {
            if (!canBook) return;
            onBook(room);
          }}
          disabled={!canBook}
          className={`w-full py-2 rounded-lg ${
            !isActive
              ? 'bg-gray-500 cursor-not-allowed'
              : canBook
                ? 'bg-blue-600'
                : 'bg-gray-600 cursor-not-allowed'
          }`}
        >
          {!isActive ? 'Inactive' : '+ Book Room'}
        </button>
        {!isActive && (
          <p className="text-xs text-red-400 mt-2">
            This room is currently inactive
          </p>
        )}
      </div>
    </div>
  );
}
