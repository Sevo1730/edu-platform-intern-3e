import { AlertTriangle, Calendar, Clock3, UserCheck } from 'lucide-react';

export function NotificationIcon({ type }: { type: string }) {
  if (type === 'warning') {
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-orange-500/20 bg-orange-500/10 text-orange-400">
        <AlertTriangle className="h-4 w-4" />
      </div>
    );
  }

  if (type === 'info') {
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/20 bg-sky-500/10 text-sky-400">
        <Clock3 className="h-4 w-4" />
      </div>
    );
  }

  if (type === 'invitation') {
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
        <UserCheck className="h-4 w-4" />
      </div>
    );
  }

  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-400">
      <Calendar className="h-4 w-4" />
    </div>
  );
}