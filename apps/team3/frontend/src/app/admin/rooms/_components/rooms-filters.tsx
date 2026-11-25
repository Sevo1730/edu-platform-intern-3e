'use client';

import { Search, ChevronDown } from 'lucide-react';
import type { RoomFilterStatus } from './types';

type Props = {
  search: string;
  status: RoomFilterStatus;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: RoomFilterStatus) => void;
};

export function RoomsFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: Props) {
  return (
    <div className="rounded-[30px] border border-white/10 bg-white/10 p-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_240px]">
        <div className="flex items-center rounded-2xl border border-white/10 bg-[#425270] px-4 py-3">
          <Search className="mr-3 h-5 w-5 text-white/50" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search rooms..."
            className="w-full bg-transparent text-sm text-white placeholder:text-white/45 outline-none"
          />
        </div>

        <div className="relative">
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value as RoomFilterStatus)}
            className="h-full w-full appearance-none rounded-2xl bg-white px-4 py-3 text-sm text-slate-400 outline-none"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        </div>
      </div>
    </div>
  );
}
