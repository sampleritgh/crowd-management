import type { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';

interface StatProps {
  title: string;
  value: string;
  change: { value: number; up: boolean } | null;
  compareLabel?: string;
}

// One metric (title, big number, "10% More than yesterday"), laid out like the Figma cards
export function Stat({ title, value, change, compareLabel = 'than yesterday' }: StatProps) {
  return (
    <div aria-label={title} role="group">
      <h3 className="text-[15px] font-medium text-gray-900">{title}</h3>
      <p className="mt-2 text-[26px] leading-8 font-semibold text-gray-900">{value}</p>
      <div className="mt-2 text-[13px] text-gray-600">
        {change ? (
          <>
            {change.up ? (
              <TrendingUp size={16} className="text-emerald-500" aria-hidden="true" />
            ) : (
              <TrendingDown size={16} className="text-red-500" aria-hidden="true" />
            )}
            <p>
              {change.value}% {change.up ? 'More' : 'Less'} {compareLabel}
            </p>
          </>
        ) : (
          <p className="pt-4">No data {compareLabel.replace('than ', 'for ')}</p>
        )}
      </div>
    </div>
  );
}

// White card wrapper used across the dashboard
export function Card({ children, className = '', label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <section aria-label={label} className={`bg-white rounded-md shadow-[0_1px_2px_rgba(0,0,0,0.06)] ${className}`}>
      {children}
    </section>
  );
}
