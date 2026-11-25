"use client";

import { useMemo } from "react";
import { DoorOpen, Settings, Wrench, Users } from "lucide-react";
import { RoomStatCard } from "./room-stat-card";
import { RoomStats } from "./types";

type Props = { stats: RoomStats };

export function RoomsStats({ stats }: Props) {
  const statCards = useMemo(
    () => [
      { title: "Total Rooms", value: stats.totalRooms, icon: DoorOpen, iconColor: "text-blue-500" },
      { title: "Active", value: stats.activeRooms, icon: Settings, iconColor: "text-green-500" },
      { title: "Maintenance", value: stats.maintenanceRooms, icon: Wrench, iconColor: "text-orange-500" },
      { title: "Avg. Capacity", value: stats.avgCapacity, icon: Users, iconColor: "text-purple-500" },
    ],
    [stats]
  );

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
      {statCards.map((item) => (
        <RoomStatCard key={item.title} {...item} />
      ))}
    </div>
  );
}