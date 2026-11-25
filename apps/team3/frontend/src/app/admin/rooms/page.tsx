'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  RoomsHeader,
  RoomsStats,
  RoomsFilters,
  RoomsTable,
  AddRoomModal,
} from './_components';
import type { Room, RoomStats, NewRoomForm } from './_components';
import { RoomFilterStatus } from './_components/types';

const DEFAULT_FORM: NewRoomForm = {
  name: '',
  capacity: '',
  equipment: '',
};

type RoomsApiResponseItem = {
  id: string;
  name: string;
  capacity: number;
  equipment: string[];
  is_active: boolean;
  bookingsToday: number;
};

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<RoomFilterStatus>('ALL');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<NewRoomForm>(DEFAULT_FORM);

  async function fetchRooms() {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`/api/rooms?${params.toString()}`, {
        cache: 'no-store',
      });

      if (!res.ok) throw new Error('Failed to fetch rooms');

      const data = await res.json();

      const mappedRooms: Room[] = (data ?? []).map(
        (room: RoomsApiResponseItem) => ({
          id: room.id,
          name: room.name,
          floor: '-',
          capacity: room.capacity,
          equipment: room.equipment ?? [],
          is_active: room.is_active,
          bookingsToday: room.bookingsToday ?? 0,
        }),
      );

      setRooms(mappedRooms);
    } catch (err) {
      console.error(err);
      alert('Өрөөнүүдийг ачааллахад алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRooms();
  }, [search]);

  const stats: RoomStats = useMemo(() => {
    const totalRooms = rooms.length;
    const activeRooms = rooms.filter((r) => r.is_active).length;
    const avgCapacity =
      totalRooms > 0
        ? Math.round(rooms.reduce((sum, r) => sum + r.capacity, 0) / totalRooms)
        : 0;

    return {
      totalRooms,
      activeRooms,
      maintenanceRooms: 0,
      avgCapacity,
    };
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    if (status === 'ALL') return rooms;
    if (status === 'ACTIVE') return rooms.filter((r) => r.is_active);
    if (status === 'INACTIVE') return rooms.filter((r) => !r.is_active);
    return rooms;
  }, [rooms, status]);
  async function handleCreateRoom() {
    try {
      setCreating(true);

      const equipmentArray = form.equipment
        .split(',')
        .map((i) => i.trim())
        .filter(Boolean);

      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          capacity: Number(form.capacity),
          equipment: equipmentArray,
        }),
      });

      if (!res.ok) throw new Error('Failed to create room');

      setIsModalOpen(false);
      setForm(DEFAULT_FORM);
      await fetchRooms();
    } catch (err) {
      console.error(err);
      alert('Өрөө үүсгэхэд алдаа гарлаа');
    } finally {
      setCreating(false);
    }
  }

  return (
    <>
      <div className="space-y-8 text-white">
        <RoomsHeader onAdd={() => setIsModalOpen(true)} />

        <RoomsStats stats={stats} />

        <RoomsFilters
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
        />

        <RoomsTable
          rooms={filteredRooms}
          loading={loading}
          onRefresh={fetchRooms}
        />
      </div>

      {isModalOpen && (
        <AddRoomModal
          form={form}
          creating={creating}
          onChange={setForm}
          onClose={() => {
            setIsModalOpen(false);
            setForm(DEFAULT_FORM);
          }}
          onCreate={handleCreateRoom}
        />
      )}
    </>
  );
}
