/** Энгийн харьцсан хугацааны текст (сервер / клиент хоёуланд ашиглаж болно) */
export function formatLastActive(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) return 'Саяхан';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'Саяхан';
  if (mins < 60) return `${mins} мин өмнө`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} цаг өмнө`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} өдрийн өмнө`;
  return date.toLocaleDateString('mn-MN');
}
