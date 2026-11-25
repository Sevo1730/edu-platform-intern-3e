'use client';

import { Bell } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import Ably from 'ably';
import { NotificationsDropdown } from './notification-dropdown';
import { NotificationItemType, mapNotifications } from './notification-utils';

export function NotificationBell({
  companyId,
  employeeId,
}: {
  companyId: string;
  employeeId: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItemType[]>([]);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.is_read).length,
    [notifications]
  );

  useEffect(() => {
    async function loadNotifications() {
      try {
        const res = await fetch('/api/notifs', { cache: 'no-store' });

        if (!res.ok) {
          setNotifications([]);
          return;
        }

        const data = await res.json();
        setNotifications(mapNotifications(data));
      } catch (error) {
        console.error('Failed to load notifications', error);
        setNotifications([]);
      }
    }

    loadNotifications();
  }, []);

  useEffect(() => {
    if (!companyId || !employeeId) return;

    const client = new Ably.Realtime({
      authUrl: '/api/ably-token',
    });

    const channelName = `company:${companyId}:employee:${employeeId}`;
    const channel = client.channels.get(channelName);

    const handleNewMessage = (message: any) => {
      const notif = message.data;

      setNotifications((prev) => {
        const exists = prev.some((item) => item.id === notif.id);
        if (exists) return prev;

        return [
          ...mapNotifications([
            {
              id: notif.id,
              title: notif.title,
              message: notif.message,
              is_read: notif.is_read,
              created_at: notif.created_at,
              booking_id: notif.booking_id,
            },
          ]),
          ...prev,
        ];
      });
    };

    const handleUpdateMessage = (message: any) => {
  const notif = message.data;

  const mappedNotif = mapNotifications([
    {
      id: notif.id,
      title: notif.title,
      message: notif.message,
      is_read: notif.is_read,
      created_at: notif.created_at,
      booking_id: notif.booking_id,
    },
  ])[0];

  setNotifications((prev) =>
    prev.map((item) =>
      item.id === notif.id
        ? {
            ...item,
            ...mappedNotif,
          }
        : item
    )
  );
};

    channel.subscribe('notification:new', handleNewMessage);
    channel.subscribe('notification:update', handleUpdateMessage);

    return () => {
      channel.unsubscribe('notification:new', handleNewMessage);
      channel.unsubscribe('notification:update', handleUpdateMessage);
    };
  }, [companyId, employeeId]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setShowAll(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch('/api/notifs/mark-all-read', {
        method: 'PATCH',
      });

      if (!res.ok) return;

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          is_read: true,
        }))
      );
    } catch (error) {
      console.error('Failed to mark notifications as read', error);
    }
  };

  const handleRespond = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notificationId ? { ...item, is_read: true } : item
      )
    );
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/80 transition hover:text-white"
      >
        <Bell className="h-[18px] w-[18px]" />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <NotificationsDropdown
          notifications={notifications}
          showAll={showAll}
          unreadCount={unreadCount}
          onMarkAllRead={handleMarkAllRead}
          onViewAll={() => setShowAll(true)}
          onRespond={handleRespond}
        />
      )}
    </div>
  );
}