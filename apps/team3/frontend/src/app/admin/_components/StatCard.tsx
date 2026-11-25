import React from 'react';

type StatCardProps = {
  title: string;
  value: number;
  icon: React.ReactNode;
};

export default function StatCard({ title, value, icon }: StatCardProps) {
  return (
    <div className="bg-white/10 rounded-2xl p-10 flex justify-between items-center">
      <div>
        <p className="text-white/60">{title}</p>
        <p className="text-4xl font-bold text-white">{value}</p>
      </div>
      <div className=" p-4 rounded-lg">{icon}</div>
    </div>
  );
}
