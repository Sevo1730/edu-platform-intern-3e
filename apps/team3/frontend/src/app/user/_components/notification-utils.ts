export type NotificationType =
  | 'booking'
  | 'warning'
  | 'info'
  | 'invitation'
  | 'response';

export type NotificationItemType = {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  booking_id: string;
  type: NotificationType;
};

export function getNotificationType(
  title: string,
  message: string
): NotificationType {
  const text = `${title} ${message}`.toLowerCase();

  // response-г invitation-аас өмнө шалгана
  if (
    text.includes('accepted the invitation') ||
    text.includes('declined the invitation') ||
    text.startsWith('accepted') ||
    text.startsWith('declined') ||
    text.includes('you accepted') ||
    text.includes('you declined')
  ) {
    return 'response';
  }

  if (
    text.includes('meeting invitation') ||
    text.includes('invited you')
  ) {
    return 'invitation';
  }

  if (
    text.includes('conflict') ||
    text.includes('overlap') ||
    text.includes('cancelled') ||
    text.includes('warning')
  ) {
    return 'warning';
  }

  if (
    text.includes('reminder') ||
    text.includes('summary') ||
    text.includes('note') ||
    text.includes('transcript')
  ) {
    return 'info';
  }

  return 'booking';
}

export function formatNotificationTime(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();

  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / (1000 * 60));
  const diffHour = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDay = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
  if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;

  return date.toLocaleDateString();
}

export function mapNotifications(
  data: Array<{
    id: string;
    title: string;
    message: string;
    is_read: boolean;
    created_at: string;
    booking_id: string;
  }>
): NotificationItemType[] {
  return data.map((item) => ({
    ...item,
    type: getNotificationType(item.title, item.message),
  }));
}