import { useState } from 'react';
import { useSite } from '../hooks/useSite';
import { useLive } from '../hooks/useLive';
import { useOverviewData } from '../hooks/useOverviewData';
import { isMockMode } from '../api/endpoints';
import { Card, Stat } from '../components/StatCard';
import OccupancyChart from '../components/OccupancyChart';
import DemographicsCharts from '../components/DemographicsCharts';
import DatePicker from '../components/DatePicker';
import { EmptyState, ErrorMessage } from '../components/StatusMessage';
import OverviewSkeleton from '../components/OverviewSkeleton';
import { formatDwell, percentChange, todayInTz } from '../utils/time';
import type { OccupancyBucket } from '../types';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const average = (buckets: OccupancyBucket[]) =>
  buckets.length ? buckets.reduce((sum, b) => sum + b.avg, 0) / buckets.length : 0;

export default function Overview() {
  const { selectedSite, error: sitesError, loading: sitesLoading } = useSite();
  const { liveOccupancy, connected } = useLive();
  const [pickedDate, setPickedDate] = useState<string | null>(null);

  const timeZone = selectedSite?.timezone ?? 'UTC';
  const today = todayInTz(timeZone);
  const date = pickedDate && pickedDate <= today ? pickedDate : today;
  const isToday = date === today;

  // Live occupancy changes for this site (from Socket.IO) trigger a refresh of the analytics
  const liveTick = selectedSite ? (liveOccupancy[selectedSite.siteId] ?? null) : null;
  const { data, error, loading } = useOverviewData(selectedSite, date, isToday, { connected, tick: liveTick });

  if (sitesError) return <ErrorMessage text={sitesError} />;
  if (!selectedSite && !sitesLoading) return <EmptyState text="No sites are available for this account." />;
  if (!selectedSite) return <OverviewSkeleton />;

  // ---- Occupancy card: live value today, daily average for past dates ----
  let occupancyTitle = 'Avg Occupancy';
  let occupancyValue = 0;
  let occupancyChange = null;
  if (data) {
    if (isToday) {
      occupancyTitle = 'Live Occupancy';
      const last = data.occupancy.at(-1);
      occupancyValue = liveOccupancy[selectedSite.siteId] ?? last?.avg ?? 0;
      // compare with yesterday at about the same time of day
      const sameTimeYesterday = last
        ? data.occupancyYesterday.find((b) => Math.abs(b.utc - (last.utc - DAY_MS)) < HOUR_MS)
        : undefined;
      occupancyChange = percentChange(occupancyValue, sameTimeYesterday?.avg ?? 0);
    } else {
      occupancyValue = average(data.occupancy);
      occupancyChange = percentChange(occupancyValue, average(data.occupancyYesterday));
    }
  }

  const noData =
    data &&
    data.footfall.footfall === 0 &&
    data.dwell.avgDwellMinutes === 0 &&
    data.occupancy.every((b) => b.avg === 0) &&
    data.demographics.every((b) => b.male + b.female === 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-medium text-gray-900">Overview</h1>
        <DatePicker value={date} max={today} onChange={setPickedDate} />
      </div>

      {isMockMode && (
        <p className="rounded-md bg-amber-50 border border-amber-200 px-4 py-2 text-sm text-amber-800">
          Demo mode: analytics are generated locally (VITE_USE_MOCK=true).
        </p>
      )}

      {error && <ErrorMessage text={error} />}
      {loading && <OverviewSkeleton />}

      {data && (
        <>
          {noData && (
            <EmptyState text="No analytics have been recorded for this site and date yet. Try another site or date." />
          )}

          <h2 className="text-base font-medium text-gray-900">Occupancy</h2>
          <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Card label="Occupancy and footfall" className="p-4 grid grid-cols-1 sm:grid-cols-2">
              <div className="sm:pr-4 sm:border-r border-gray-200">
                <Stat
                  title={occupancyTitle}
                  value={Math.round(occupancyValue).toLocaleString()}
                  change={occupancyChange}
                />
              </div>
              <div className="pt-4 sm:pt-0 sm:pl-10">
                <Stat
                  title={isToday ? "Today\u2019s Footfall" : 'Footfall'}
                  value={data.footfall.footfall.toLocaleString()}
                  change={percentChange(data.footfall.footfall, data.footfallYesterday.footfall)}
                />
              </div>
            </Card>
            <Card label="Average dwell time" className="p-4">
              <Stat
                title="Avg Dwell Time"
                value={formatDwell(data.dwell.avgDwellMinutes)}
                change={percentChange(data.dwell.avgDwellMinutes, data.dwellYesterday.avgDwellMinutes)}
              />
            </Card>
          </div>

          <OccupancyChart buckets={data.occupancy} timeZone={timeZone} showLive={isToday} />

          <h2 className="pt-2 text-base font-medium text-gray-900">Demographics</h2>
          <DemographicsCharts buckets={data.demographics} timeZone={timeZone} />
        </>
      )}
    </div>
  );
}
