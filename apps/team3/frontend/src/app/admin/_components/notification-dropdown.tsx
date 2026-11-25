import { Check } from 'lucide-react';
import { NotificationItem } from './notification-item';
import { NotificationItemType } from './notification-utils';

type Props = {
  notifications: NotificationItemType[];
  showAll: boolean;
  unreadCount: number;
  onMarkAllRead: () => void;
  onViewAll: () => void;
  onRespond: (notificationId: string) => void;
};

export function NotificationsDropdown({
  notifications,
  showAll,
  unreadCount,
  onMarkAllRead,
  onViewAll,
  onRespond,
}: Props) {
  const visibleNotifications = showAll
    ? notifications
    : notifications.slice(0, 5);

  return (
    <div className="absolute right-0 top-[54px] z-50 w-[360px] overflow-hidden rounded-[18px] border border-white/10 bg-[#1b2a44] shadow-2xl">
      <div className="flex items-start justify-between border-b border-white/10 px-4 py-4">
        <div>
          <h3 className="text-[17px] font-bold text-white">Notifications</h3>
          <p className="mt-1 text-[12px] text-white/55">
            {unreadCount} unread notifications
          </p>
        </div>

        <button
          onClick={onMarkAllRead}
          className="flex items-center gap-1.5 text-[12px] font-medium text-[#55a3ff] transition hover:text-white"
        >
          <Check className="h-3.5 w-3.5" />
          Mark all read
        </button>
      </div>

      <div className="max-h-[380px] overflow-y-auto">
        {visibleNotifications.length > 0 ? (
          visibleNotifications.map((item) => (
            <NotificationItem
              key={item.id}
              item={item}
              onRespond={onRespond}
            />
          ))
        ) : (
          <div className="px-4 py-8 text-center text-sm text-white/45">
            No notifications yet
          </div>
        )}
      </div>

      {!showAll && notifications.length > 5 && (
        <div className="px-4 py-4 text-center">
          <button
            onClick={onViewAll}
            className="text-[14px] font-semibold text-[#4ea1ff] transition hover:text-white"
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
}