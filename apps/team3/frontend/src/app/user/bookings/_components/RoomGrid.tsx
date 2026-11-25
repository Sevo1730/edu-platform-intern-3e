'use client';
import { RoomCard } from './RoomCard';
import { Room } from './types';

type Props = {
  rooms: Room[];
  onBook: (room: Room) => void;
};

export function RoomGrid({ rooms, onBook }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {rooms?.length > 0 ? (
        rooms.map((room) => (
          <RoomCard key={room.id} room={room} onBook={onBook} />
        ))
      ) : (
        <p className="text-gray-400">No rooms</p>
      )}
    </div>
  );
}
