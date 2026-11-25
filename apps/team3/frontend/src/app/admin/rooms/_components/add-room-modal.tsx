'use client';

import { X } from 'lucide-react';
import { NewRoomForm } from './types';

type Props = {
  form: NewRoomForm;
  creating: boolean;
  onChange: (form: NewRoomForm) => void;
  onClose: () => void;
  onCreate: () => void;
};

export function AddRoomModal({
  form,
  creating,
  onChange,
  onClose,
  onCreate,
}: Props) {
  const set = (key: keyof NewRoomForm, value: string) =>
    onChange({ ...form, [key]: value });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-[2px]">
      <div className="w-full max-w-2xl rounded-[28px] border border-white/10 bg-[#081735] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Add New Room</h2>
            <p className="mt-1 text-sm text-white/60">
              Create a new meeting room
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-white">
              Room Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="Conference Room A"
              className="w-full rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-800 outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-white">
              Capacity
            </label>
            <input
              type="number"
              value={form.capacity}
              onChange={(e) => set('capacity', e.target.value)}
              placeholder="10"
              className="w-full rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-800 outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-white">
              Equipment
            </label>
            <input
              type="text"
              value={form.equipment}
              onChange={(e) => set('equipment', e.target.value)}
              placeholder="TV, WiFi, Whiteboard"
              className="w-full rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-800 outline-none"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-2xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            Cancel
          </button>

          <button
            onClick={onCreate}
            disabled={creating}
            className="rounded-2xl bg-black px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            {creating ? 'Creating...' : 'Create Room'}
          </button>
        </div>
      </div>
    </div>
  );
}
