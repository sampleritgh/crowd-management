import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState } from './StatusMessage';
import { Card } from './StatCard';
import { ChartLegend, LiveTag } from './ChartParts';
import { axisTick } from '../utils/chart';
import { formatTime } from '../utils/time';
import type { OccupancyBucket } from '../types';

const LINE = '#6aa6a3';

interface Props {
  buckets: OccupancyBucket[];
  timeZone: string;
  showLive: boolean;
}

export default function OccupancyChart({ buckets, timeZone, showLive }: Props) {
  const data = buckets.map((b) => ({ time: formatTime(b.utc, timeZone), occupancy: Math.round(b.avg) }));
  const hasData = data.some((d) => d.occupancy > 0);
  const liveTime = data.at(-1)?.time;

  return (
    <Card label="Overall occupancy" className="p-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-[15px] font-medium text-gray-900">Overall Occupancy</h2>
        <ChartLegend items={[{ label: 'Occupancy', color: LINE }]} />
      </div>
      {!hasData ? (
        <EmptyState text="No occupancy data for this period." />
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 16, right: 16, left: 4, bottom: 18 }}>
              <defs>
                <linearGradient id="occFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={LINE} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={LINE} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#e5e7eb" />
              <XAxis
                dataKey="time"
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                minTickGap={24}
                label={{ value: 'Time', position: 'insideBottom', offset: -12, fontSize: 12, fill: '#111827' }}
              />
              <YAxis
                tick={axisTick}
                tickLine={false}
                axisLine={{ stroke: '#d1d5db' }}
                width={48}
                label={{ value: 'Count', angle: -90, position: 'insideLeft', offset: 8, fontSize: 12, fill: '#111827' }}
              />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="occupancy"
                name="Occupancy"
                stroke={LINE}
                strokeWidth={1.6}
                fill="url(#occFill)"
              />
              {showLive && liveTime && (
                <ReferenceLine x={liveTime} stroke="#b91c1c" strokeDasharray="3 3" label={<LiveTag />} />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
