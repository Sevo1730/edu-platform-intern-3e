"use client";

import { Plus } from "lucide-react";

type Props = { onAdd: () => void };

export function RoomsHeader({ onAdd }: Props) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Rooms Management</h1>
        <p className="mt-1 text-sm text-white/50">Manage meeting rooms, capacity, and equipment</p>
      </div>
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-2 rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
      >
        <Plus className="h-4 w-4" />
        Add Room
      </button>
    </div>
  );
}