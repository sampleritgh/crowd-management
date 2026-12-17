import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { User } from 'lucide-react';
import { EmptyState } from './StatusMessage';
import { Card } from './StatCard';
import { ChartLegend } from './ChartParts';
import { axisTick } from '../utils/chart';
import { formatTime } from '../utils/time';
import type { DemographicsBucket } from '../types';

const MALE = '#6aa6a3';
const FEMALE = '#a9d8d4';

interface Props {
  buckets: DemographicsBucket[];
  timeZone: string;
}

export default function DemographicsCharts({ buckets, timeZone }: Props) {
  const male = buckets.reduce((sum, b) => sum + b.male, 0);
  const female = buckets.reduce((sum, b) => sum + b.female, 0);
  const total = male + female;
  const malePct = total ? Math.round((male / total) * 100) : 0;
  const femalePct = total ? 100 - malePct : 0;

  const pieData = [
    { name: 'Males', value: male, color: MALE },
    { name: 'Females', value: female, color: FEMALE },
  ];
  const lineData = buckets.map((b) => ({ time: formatTime(b.utc, timeZone), Male: b.male, Female: b.female }));

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] items-start">
      <Card label="Chart of demographics" className="p-4">
        <h2 className="text-[15px] font-medium text-gray-900 mb-2">Chart of Demographics</h2>
        {total === 0 ? (
          <EmptyState text="No demographics data for this period." />
        ) : (
          <>
            <div className="relative h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="68%"
                    outerRadius="92%"
                    paddingAngle={3}
                    cornerRadius={6}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                  >
                    {pieData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[11px] text-gray-600">Total Crowd</span>
                <span className="text-sm font-semibold text-gray-900">100%</span>
              </div>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-gray-900">
              <li className="flex items-center gap-2">
                <User size={18} fill={MALE} stroke={MALE} aria-hidden="true" />
                <span>
                  <b className="font-semibold">{malePct}%</b> Males
                </span>
              </li>
              <li className="flex items-center gap-2">
                <User size={18} fill={FEMALE} stroke={FEMALE} aria-hidden="true" />
                <span>
                  <b className="font-semibold">{femalePct}%</b> Females
                </span>
              </li>
            </ul>
          </>
        )}
      </Card>

      <Card label="Demographics analysis" className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[15px] font-medium text-gray-900">Demographics Analysis</h2>
          <ChartLegend
            items={[
              { label: 'Male', color: MALE },
              { label: 'Female', color: FEMALE },
            ]}
          />
        </div>
        {total === 0 ? (
          <EmptyState text="No demographics data for this period." />
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={lineData} margin={{ top: 10, right: 16, left: 4, bottom: 18 }}>
                <defs>
                  <linearGradient id="demoFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={MALE} stopOpacity={0.18} />
                    <stop offset="100%" stopColor={MALE} stopOpacity={0.02} />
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
                <Area type="monotone" dataKey="Male" stroke={MALE} strokeWidth={1.6} fill="url(#demoFill)" />
                <Area type="monotone" dataKey="Female" stroke={FEMALE} strokeWidth={1.6} fill="#ffffff" fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
}
