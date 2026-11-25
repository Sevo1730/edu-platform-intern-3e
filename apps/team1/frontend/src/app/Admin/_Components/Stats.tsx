import type { LucideIcon } from 'lucide-react';

export type AdminStatItem = {
  label: string;
  value: number | undefined;
  icon: LucideIcon;
  color: string;
};

export default function Stats({ stats }: { stats: AdminStatItem[] }) {
  if (!stats.length) return null;

  return (
    <div className="scroll-mt-28 mb-8 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const display = stat.value === undefined ? '—' : stat.value;

        return (
          <div
            key={stat.label}
            className="flex min-h-[7.75rem] flex-col rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm ring-1 ring-gray-950/5 sm:min-h-0 sm:p-7"
          >
            <p className="text-sm font-medium leading-snug text-gray-600">
              {stat.label}
            </p>
            <div className="mt-auto flex flex-1 items-end justify-between gap-4 pt-5">
              <p className="min-w-0 text-3xl font-bold leading-none tracking-tight text-gray-900 tabular-nums sm:text-[2rem]">
                {display}
              </p>
              <div
                className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={22} strokeWidth={2} className="opacity-95" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
