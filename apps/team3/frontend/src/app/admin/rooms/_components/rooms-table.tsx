'use client';

import { Users, ChevronDown, Pencil, Trash } from 'lucide-react';
import { useState } from 'react';
import type { Room } from './types';
import RoomUpdate from './room-update';

type Props = {
  rooms: Room[];
  loading: boolean;
  onRefresh: () => void;
};

export function RoomsTable({ rooms, loading, onRefresh }: Props) {
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (room: Room) => {
    if (!confirm(`Deactivate "${room.name}"?`)) return;

    try {
      setDeletingId(room.id);

      const res = await fetch(`/api/rooms/${room.id}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Delete failed');
      }

      if (data.bookingsAffected > 0) {
        alert(
          `Room deactivated. It has ${data.bookingsAffected} existing bookings.`,
        );
      }

      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/10">
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-left">
              {[
                'Room Name',
                'Floor',
                'Capacity',
                'Equipment',
                'Status',
                'Bookings Today',
                'Action',
              ].map((h) => (
                <th key={h} className="px-5 py-4 text-sm font-bold text-white">
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-8 text-center text-sm text-white/60"
                >
                  Loading...
                </td>
              </tr>
            ) : rooms.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-8 text-center text-sm text-white/60"
                >
                  No rooms found
                </td>
              </tr>
            ) : (
              rooms.map((room, index) => (
                <tr
                  key={room.id}
                  className={
                    index !== rooms.length - 1 ? 'border-b border-white/10' : ''
                  }
                >
                  <td className="px-5 py-4 text-sm font-semibold text-white">
                    {room.name}
                  </td>

                  <td className="px-5 py-4 text-sm text-white/90">
                    {room.floor}
                  </td>

                  <td className="px-5 py-4 text-sm text-white/90">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-white/50" />
                      <span>{room.capacity}</span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex max-w-[260px] flex-wrap gap-1.5">
                      {room.equipment.map((item) => (
                        <span
                          key={item}
                          className="rounded-xl border border-[#415170] bg-transparent px-3 py-1 text-xs font-semibold text-white/90"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-2xl px-3 py-1 text-xs font-semibold ${
                        room.is_active
                          ? 'bg-[#d8f5d9] text-[#12823b]'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {room.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-white/35">
                    <div className="flex items-center gap-3">
                      <ChevronDown className="h-4 w-4 text-white/35" />
                      <span>{room.bookingsToday}</span>
                    </div>
                  </td>

                  <td className="px-5 py-4 gap-2 flex">
                    <button
                      className="text-white transition hover:opacity-80"
                      onClick={() => setEditingRoom(room)}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      disabled={deletingId === room.id}
                      className="text-red-500 transition hover:opacity-80 disabled:opacity-40"
                      onClick={() => handleDelete(room)}
                    >
                      {deletingId === room.id ? (
                        <span className="text-xs">Deleting...</span>
                      ) : (
                        <Trash className="h-4 w-4" />
                      )}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingRoom && (
        <RoomUpdate
          room={editingRoom}
          onClose={() => setEditingRoom(null)}
          onUpdated={() => {
            setEditingRoom(null);
            onRefresh();
          }}
        />
      )}
    </div>
  );
}
