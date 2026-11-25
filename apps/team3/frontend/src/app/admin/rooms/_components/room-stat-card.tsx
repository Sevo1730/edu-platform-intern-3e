import { LucideIcon } from "lucide-react";

type Props = {
  title: string;
  value: number;
  icon: LucideIcon;
  iconColor: string;
};

export function RoomStatCard({ title, value, icon: Icon, iconColor }: Props) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/10 px-6 py-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-white/35">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-[#08142b]">{value}</h3>
        </div>
        <div className={iconColor}>
          <Icon className="h-8 w-8" strokeWidth={2.2} />
        </div>
      </div>
    </div>
  );
}