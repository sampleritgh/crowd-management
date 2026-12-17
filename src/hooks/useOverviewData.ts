import { useEffect, useRef, useState } from 'react';
import { analyticsApi } from '../api/endpoints';
import { getErrorMessage } from '../utils/errors';
import { getRangeForDate, shiftDate } from '../utils/time';
import type {
  DemographicsBucket,
  DwellResponse,
  FootfallResponse,
  OccupancyBucket,
  Site,
} from '../types';

export interface OverviewData {
  footfall: FootfallResponse;
  footfallYesterday: FootfallResponse;
  dwell: DwellResponse;
  dwellYesterday: DwellResponse;
  occupancy: OccupancyBucket[];
  occupancyYesterday: OccupancyBucket[]; // yesterday up to the same time when viewing today
  demographics: DemographicsBucket[];
}

// Live updates come from Socket.IO. When a live event arrives we reload the analytics,
// but at most once every 30 s. Only if the socket is down do we fall back to a 60 s timer.
const MIN_RELOAD_GAP_MS = 30_000;
const FALLBACK_REFRESH_MS = 60_000;
const DAY_MS = 24 * 60 * 60 * 1000;

// Last loaded data per site+date (this tab only). Coming back to a page or site shows it at once,
// then it is replaced by fresh numbers from the API.
const cache = new Map<string, OverviewData>();

// Loads everything the Overview page needs for one site + one local date
export function useOverviewData(
  site: Site | null,
  date: string,
  isToday: boolean,
  live: { connected: boolean; tick: unknown } = { connected: false, tick: null }
) {
  const key = site ? `${site.siteId}|${date}` : '';
  const [result, setResult] = useState<{ key: string; data?: OverviewData; error?: string }>({
    key: '',
  });
  const reload = useRef<() => void>(() => {});
  const lastLoad = useRef(0);

  useEffect(() => {
    if (!site) return;
    let cancelled = false; // ignore answers that arrive after the user switched site/date

    const today = { siteId: site.siteId, ...getRangeForDate(site.timezone, date) };
    const yesterdayRange = getRangeForDate(site.timezone, shiftDate(date, -1));

    const load = () => {
      lastLoad.current = Date.now();
      // For today, compare with yesterday only up to the same time of day (fair comparison)
      const yesterday = {
        siteId: site.siteId,
        fromUtc: yesterdayRange.fromUtc,
        toUtc: isToday ? Math.min(yesterdayRange.toUtc, Date.now() - DAY_MS) : yesterdayRange.toUtc,
      };
      return Promise.all([
        analyticsApi.footfall(today),
        analyticsApi.footfall(yesterday),
        analyticsApi.dwell(today),
        analyticsApi.dwell(yesterday),
        analyticsApi.occupancy(today),
        analyticsApi.occupancy(yesterday),
        analyticsApi.demographics(today),
      ])
        .then(([ff, ffY, dw, dwY, occ, occY, demo]) => {
          if (cancelled) return;
          // The API returns buckets for the whole day, including future hours (always 0).
          // Keep only hours that have already started.
          const now = Date.now();
          const started = <T extends { utc: number }>(buckets: T[], until: number) =>
            buckets.filter((b) => b.utc <= until);
          const fresh: OverviewData = {
              footfall: ff,
              footfallYesterday: ffY,
              dwell: dw,
              dwellYesterday: dwY,
              occupancy: started(occ.buckets, now),
              occupancyYesterday: started(occY.buckets, isToday ? now - DAY_MS : Infinity),
              demographics: started(demo.buckets, now),
          };
          cache.set(key, fresh);
          setResult({ key, data: fresh });
        })
        .catch((err) => {
          if (!cancelled) setResult({ key, error: getErrorMessage(err) });
        });
    };

    load();
    reload.current = load;

    return () => {
      cancelled = true;
      reload.current = () => {};
    };
  }, [site, date, isToday, key]);

  // A live Socket.IO event for this site arrived: refresh today's numbers (throttled)
  useEffect(() => {
    if (!isToday || live.tick === null || live.tick === undefined) return;
    const wait = Math.max(0, lastLoad.current + MIN_RELOAD_GAP_MS - Date.now());
    const timer = setTimeout(() => reload.current(), wait);
    return () => clearTimeout(timer);
  }, [live.tick, isToday]);

  // Fallback only while the socket is disconnected: refresh every minute
  useEffect(() => {
    if (!isToday || live.connected) return;
    const timer = setInterval(() => reload.current(), FALLBACK_REFRESH_MS);
    return () => clearInterval(timer);
  }, [isToday, live.connected]);

  const isCurrent = result.key === key;
  const cached = cache.get(key);
  return {
    data: isCurrent && result.data ? result.data : cached,
    error: isCurrent ? result.error : undefined,
    loading: !!site && !isCurrent && !cached,
  };
}
