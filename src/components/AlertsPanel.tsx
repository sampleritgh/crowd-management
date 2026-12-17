import { useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
import type { LiveAlert } from '../types';

const badgeStyle: Record<string, string> = {
  high: 'bg-red-700',
  critical: 'bg-red-700',
  medium: 'bg-amber-500',
  warning: 'bg-amber-500',
  low: 'bg-emerald-600',
};

const label = (severity: string) => severity.charAt(0).toUpperCase() + severity.slice(1);

function formatDate(utc: number, timeZone: string) {
  const date = new Intl.DateTimeFormat('en-US', { timeZone, month: 'long', day: '2-digit', year: 'numeric' })
    .format(utc)
    .replace(',', '');
  const time = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(
    utc
  );
  return { date, time };
}

interface Props {
  alerts: LiveAlert[];
  newCount: number; // how many of the top alerts arrived since the panel was last opened
  timeZone: string;
  onClose: () => void;
}

// Right-hand drawer listing live alerts (matches the "Alerts" frame in the Figma prototype)
export default function AlertsPanel({ alerts, newCount, timeZone, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Alerts"
        className="absolute right-0 top-0 h-full w-[300px] max-w-[90vw] bg-white shadow-xl flex flex-col"
      >
        <div className="flex items-center justify-between px-3 h-12 shrink-0">
          <h2 className="text-[15px] font-medium text-gray-900">Alerts</h2>
          <button type="button" onClick={onClose} aria-label="Close alerts" className="p-1 rounded hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <ul className="flex-1 overflow-y-auto px-2 pb-3 space-y-2">
          {alerts.length === 0 && <li className="py-10 text-center text-sm text-gray-500">No alerts yet</li>}
          {alerts.map((a, i) => {
            const { date, time } = formatDate(a.time, timeZone);
            const isNew = i < newCount;
            return (
              <li
                key={a.id}
                className={`rounded-lg border px-3 py-2.5 ${
                  isNew ? 'bg-[#cfeeee] border-[#7cc9c7]' : 'bg-white border-gray-200'
                }`}
              >
                <p className="text-xs text-gray-600">
                  {date} <span className="ml-1 font-semibold text-gray-900">{time}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900">{a.title}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-xs text-gray-600">
                    {a.zoneName && (
                      <>
                        <MapPin size={13} aria-hidden="true" />
                        {a.zoneName}
                      </>
                    )}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium text-white ${
                      badgeStyle[a.severity] ?? 'bg-gray-500'
                    }`}
                  >
                    {label(a.severity)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
