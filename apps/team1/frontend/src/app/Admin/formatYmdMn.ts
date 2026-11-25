export function formatYmdMn(isoYmd: string): string | null {
  const d = isoYmd.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  const [y, m, day] = d.split('-').map(Number);
  const date = new Date(y, m - 1, day);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat('mn-MN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return d;
  }
}
