'use client';

import { useState } from 'react';
import type { Room } from './types';

type Props = {
  room: Room;
  onClose: () => void;
  onUpdated: () => void;
};

export default function RoomUpdate({ room, onClose, onUpdated }: Props) {
  const [form, setForm] = useState({
    name: room.name,
    capacity: room.capacity,
    equipment: room.equipment.join(', '),
    is_active: room.is_active,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    try {
      setSaving(true);
      setError(null);

      const res = await fetch(`/api/rooms/${room.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          capacity: Number(form.capacity),
          equipment: form.equipment
            .split(',')
            .map((e) => e.trim())
            .filter(Boolean),
          is_active: form.is_active,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to update room');
      }

      onUpdated();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Өрөөг шинэчлэхэд алдаа гарлаа');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-md rounded-2xl bg-[#1f2937] p-6 text-white shadow-xl space-y-5">
        <h2 className="text-xl font-bold">Edit Room</h2>

        <div>
          <label className="block text-sm text-white/70 mb-1">Room name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg bg-black/30 px-3 py-2 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-white/70 mb-1">Capacity</label>
          <input
            type="number"
            value={form.capacity}
            onChange={(e) =>
              setForm({ ...form, capacity: Number(e.target.value) })
            }
            className="w-full rounded-lg bg-black/30 px-3 py-2 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-white/70 mb-1">
            Equipment (comma separated)
          </label>
          <input
            value={form.equipment}
            onChange={(e) => setForm({ ...form, equipment: e.target.value })}
            className="w-full rounded-lg bg-black/30 px-3 py-2 outline-none"
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span>Status</span>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) =>
                setForm({ ...form, is_active: e.target.checked })
              }
            />
            <span>{form.is_active ? 'ACTIVE' : 'INACTIVE'}</span>
          </div>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            disabled={saving}
            className="rounded-lg bg-gray-600 px-4 py-2 hover:bg-gray-500"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-green-600 px-4 py-2 hover:bg-green-500 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
