/** Огноонууд `YYYY-MM-DD`. Гэрээний (эсвэл бусад) огноо интервалд орсон эсэх. */
export function matchesDateInRange(
  isoDate: string,
  dateFrom: string,
  dateTo: string,
): boolean {
  if (!dateFrom && !dateTo) return true;
  const d = isoDate.slice(0, 10);
  if (!d) return false;
  if (dateFrom && d < dateFrom) return false;
  if (dateTo && d > dateTo) return false;
  return true;
}
