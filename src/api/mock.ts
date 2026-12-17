// Demo data with the same shapes as the real API.
// Used only when VITE_USE_MOCK=true, because staging returns empty analytics.
import type { AnalyticsRequest, DemographicsResponse, DwellResponse, EntryExitResponse, FootfallResponse, OccupancyResponse, EntryRecordWithGender } from '../types';
import type { EntryExitRequest } from './endpoints';

const HOUR_MS = 60 * 60 * 1000;
const NAMES = [
  'Aisha Khan', 'Rahul Mehta', 'Sara Ali', 'John Carter', 'Priya Nair', 'Omar Haddad',
  'Mei Tanaka', 'Arjun Rao', 'Fatima Noor', 'Liam Smith', 'Ananya Iyer', 'Yusuf Rahman',
];
const ZONES = ['Main Entrance', 'Food Court', 'Atrium', 'Parking Level 1', 'VIP Lounge'];

// Small seeded random generator, so the same site + day always gives the same numbers
function seeded(seedText: string) {
  let seed = 0;
  for (const ch of seedText) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

// Visitors by hour of day: quiet at night, busy in the afternoon/evening
const crowdCurve = (hour: number) => Math.max(0.05, Math.exp(-((hour - 16) ** 2) / 18));

function hourlyBuckets(body: AnalyticsRequest) {
  const end = Math.min(body.toUtc, Date.now());
  const buckets: { utc: number; hour: number }[] = [];
  for (let utc = body.fromUtc, hour = 0; utc <= end; utc += HOUR_MS, hour++) {
    buckets.push({ utc, hour });
  }
  return buckets;
}

const delay = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 300));

function occupancy(body: AnalyticsRequest): Promise<OccupancyResponse> {
  const rand = seeded(`${body.siteId}-${body.fromUtc}-occ`);
  const buckets = hourlyBuckets(body).map(({ utc, hour }) => ({
    utc,
    local: '',
    avg: Math.round(900 * crowdCurve(hour) * (0.85 + rand() * 0.3)),
  }));
  return delay({ ...body, timezone: 'UTC', buckets });
}

function demographics(body: AnalyticsRequest): Promise<DemographicsResponse> {
  const rand = seeded(`${body.siteId}-${body.fromUtc}-demo`);
  const buckets = hourlyBuckets(body).map(({ utc, hour }) => {
    const total = 300 * crowdCurve(hour) * (0.85 + rand() * 0.3);
    const maleShare = 0.5 + (rand() - 0.5) * 0.2;
    return { utc, local: '', male: Math.round(total * maleShare), female: Math.round(total * (1 - maleShare)) };
  });
  return delay({ ...body, timezone: 'UTC', buckets });
}

function footfall(body: AnalyticsRequest): Promise<FootfallResponse> {
  const rand = seeded(`${body.siteId}-${body.fromUtc}-ff`);
  const total = hourlyBuckets(body).reduce((sum, b) => sum + 260 * crowdCurve(b.hour) * (0.8 + rand() * 0.4), 0);
  return delay({ ...body, footfall: Math.round(total) });
}

function dwell(body: AnalyticsRequest): Promise<DwellResponse> {
  const rand = seeded(`${body.siteId}-${body.fromUtc}-dw`);
  const hasData = hourlyBuckets(body).length > 0;
  return delay({
    ...body,
    avgDwellMinutes: hasData ? Math.round((6 + rand() * 6) * 100) / 100 : 0,
    dwellRecords: hasData ? Math.round(200 + rand() * 300) : 0,
  });
}

function entryExit(body: EntryExitRequest): Promise<EntryExitResponse> {
  const rand = seeded(`${body.siteId}-${body.fromUtc}-ee`);
  const end = Math.min(body.toUtc, Date.now());
  const count = end > body.fromUtc ? 137 : 0;
  const all: EntryRecordWithGender[] = Array.from({ length: count }, (_, i) => {
    const entryUtc = body.fromUtc + Math.floor(rand() * (end - body.fromUtc));
    const dwellMinutes = Math.round(2 + rand() * 40);
    const exitUtc = entryUtc + dwellMinutes * 60000;
    const stillInside = exitUtc > end;
    const zone = ZONES[Math.floor(rand() * ZONES.length)];
    return {
      personId: `P-${1000 + i}`,
      personName: NAMES[Math.floor(rand() * NAMES.length)],
      gender: rand() < 0.5 ? 'male' : 'female',
      zoneId: zone.toLowerCase().replace(/\s+/g, '-'),
      zoneName: zone,
      severity: zone === 'VIP Lounge' ? 'high' : 'low',
      entryUtc,
      entryLocal: '',
      exitUtc: stillInside ? null : exitUtc,
      exitLocal: null,
      dwellMinutes: stillInside ? null : dwellMinutes,
    };
  }).sort((a, b) => b.entryUtc - a.entryUtc);

  const start = (body.pageNumber - 1) * body.pageSize;
  return delay({
    siteId: body.siteId,
    totalRecords: all.length,
    totalPages: Math.ceil(all.length / body.pageSize),
    pageNumber: body.pageNumber,
    pageSize: body.pageSize,
    records: all.slice(start, start + body.pageSize),
  });
}

export const mockAnalyticsApi = { footfall, dwell, occupancy, demographics, entryExit };
