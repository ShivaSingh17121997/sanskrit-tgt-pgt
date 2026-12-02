/** Whole days from today (India time) to an ISO date. */
export function daysLeft(iso: string) {
  const ist = new Date(Date.now() + 5.5 * 3600e3);
  const today = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
  const [y, m, d] = iso.split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - today) / 86400e3);
}
