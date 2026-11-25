'use client';

import { useState } from 'react';
import {
  NotificationItemType,
  formatNotificationTime,
} from './notification-utils';
import { NotificationIcon } from './notification-icon';

type Props = {
  item: NotificationItemType;
  onRespond: (notificationId: string) => void;
};

export function NotificationItem({ item, onRespond }: Props) {
  const [loading, setLoading] = useState(false);

  const isInvitation = item.type === 'invitation' && !item.is_read;

  const handleRespond = async (action: 'accept' | 'decline') => {
    try {
      setLoading(true);

      const res = await fetch(`/api/notifs/${item.id}/respond`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to respond');
      }

      onRespond(item.id);
      window.location.reload();
    } catch (error) {
      console.error(`Failed to ${action} invitation:`, error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-3 border-b border-white/10 px-4 py-3.5">
      <NotificationIcon type={item.type} />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h4 className="text-[14px] font-semibold text-white">
              {item.title}
            </h4>

            <p className="mt-1 text-[13px] leading-5 text-white/60">
              {item.message}
            </p>

            <p className="mt-1.5 text-[12px] text-white/35">
              {formatNotificationTime(item.created_at)}
            </p>

            {isInvitation && (
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => handleRespond('accept')}
                  disabled={loading}
                  className="rounded-lg bg-emerald-500 px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-emerald-600 disabled:opacity-60"
                >
                  {loading ? 'Saving...' : 'Accept'}
                </button>

                <button
                  onClick={() => handleRespond('decline')}
                  disabled={loading}
                  className="rounded-lg bg-rose-500 px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-rose-600 disabled:opacity-60"
                >
                  {loading ? 'Saving...' : 'Decline'}
                </button>
              </div>
            )}
          </div>

          {!item.is_read && (
            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#2f80ff]" />
          )}
        </div>
      </div>
    </div>
  );
}
