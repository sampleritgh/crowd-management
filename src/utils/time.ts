const DAY_MS = 24 * 60 * 60 * 1000;

// How many ms a timezone is ahead of UTC right now (Dubai = +4 hours)
function tzOffsetMs(timeZone: string, date: Date): number {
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

// daysAgo = 0 → today, 1 → yesterday (in the site's own timezone)
export function getDayRange(timeZone: string, daysAgo = 0) {
  const now = new Date();
  const offset = tzOffsetMs(timeZone, now);
  const localNow = new Date(now.getTime() + offset);
  const localMidnight =
    Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), localNow.getUTCDate()) -
    daysAgo * DAY_MS;
  const fromUtc = localMidnight - offset;
  return { fromUtc, toUtc: fromUtc + DAY_MS - 1 };
}

// 8.5 → "08min 30sec" (same format as the Figma card)
export function formatDwell(minutes: number): string {
  const m = Math.floor(minutes);
  const s = Math.round((minutes - m) * 60);
  return `${String(m).padStart(2, '0')}min ${String(s).padStart(2, '0')}sec`;
}

// today vs yesterday → { value: 10, up: true }, or null if yesterday had no data
export function percentChange(today: number, yesterday: number) {
  if (!yesterday) return null;
  const change = ((today - yesterday) / yesterday) * 100;
  return { value: Math.abs(Math.round(change)), up: change >= 0 };
}