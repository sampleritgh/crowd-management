const DAY_MS = 24 * 60 * 60 * 1000;

// How many ms a timezone is ahead of UTC at a given moment (Dubai = +4 hours)
export function tzOffsetMs(timeZone: string, date: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date);
  const v = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const asIfUtc = Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour, +v.minute, +v.second);
  return asIfUtc - (date.getTime() - date.getMilliseconds());
}

// Today's date in the site's timezone, as "YYYY-MM-DD" (the format <input type="date"> uses)
export function todayInTz(timeZone: string, now: Date = new Date()): string {
  const local = new Date(now.getTime() + tzOffsetMs(timeZone, now));
  return local.toISOString().slice(0, 10);
}

// "2026-12-16" + 1 day → "2026-12-17"
export function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d) + days * DAY_MS).toISOString().slice(0, 10);
}

// The UTC moment when a local date starts (midnight) in the site's timezone
function startOfDayUtc(timeZone: string, date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  const midnightAsUtc = Date.UTC(y, m - 1, d);
  // Two passes so days when clocks change (daylight saving) are still correct
  const guess = midnightAsUtc - tzOffsetMs(timeZone, new Date(midnightAsUtc));
  return midnightAsUtc - tzOffsetMs(timeZone, new Date(guess));
}

// Full local day (midnight to midnight) in the site's timezone → { fromUtc, toUtc } in epoch ms
export function getRangeForDate(timeZone: string, date: string) {
  const fromUtc = startOfDayUtc(timeZone, date);
  const toUtc = startOfDayUtc(timeZone, shiftDate(date, 1)) - 1;
  return { fromUtc, toUtc };
}

// daysAgo = 0 → today, 1 → yesterday (in the site's own timezone)
export function getDayRange(timeZone: string, daysAgo = 0) {
  return getRangeForDate(timeZone, shiftDate(todayInTz(timeZone), -daysAgo));
}

// Epoch ms → "14:30" in the site's timezone
export function formatTime(utc: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(utc);
}

// 8.5 → "08min 30sec" (same format as the Figma card)
export function formatDwell(minutes: number): string {
  let m = Math.floor(minutes);
  let s = Math.round((minutes - m) * 60);
  if (s === 60) {
    m += 1;
    s = 0;
  }
  return `${String(m).padStart(2, '0')}min ${String(s).padStart(2, '0')}sec`;
}

// today vs yesterday → { value: 10, up: true }, or null if yesterday had no data
export function percentChange(today: number, yesterday: number) {
  if (!yesterday) return null;
  const change = ((today - yesterday) / yesterday) * 100;
  return { value: Math.abs(Math.round(change)), up: change >= 0 };
}

// Epoch ms → "11:05 AM" in the site's timezone (format used in the Crowd Entries table)
export function formatClock(utc: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, hour: '2-digit', minute: '2-digit', hour12: true }).format(utc);
}

// 20 → "00:20", 95 → "01:35" (hours:minutes, as in the Crowd Entries design)
export function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

// Page numbers to show: [1, 2, 3, '…', 10] style
export function pageList(current: number, total: number): (number | '…')[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  if (current <= 3) [2, 3].forEach((p) => pages.add(p));
  if (current >= total - 2) [total - 2, total - 1].forEach((p) => pages.add(p));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('…');
    out.push(p);
  });
  return out;
}

// Backend times may arrive as epoch ms, epoch seconds, a numeric string or an ISO string → epoch ms (or null)
export function toEpochMs(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  if (Number.isFinite(n) && n > 0) return n < 1e12 ? n * 1000 : n;
  const parsed = typeof value === 'string' ? Date.parse(value) : NaN;
  return Number.isNaN(parsed) ? null : parsed;
}
