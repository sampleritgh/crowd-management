import { useRef } from 'react';
import { Calendar } from 'lucide-react';

interface Props {
  value: string; // "YYYY-MM-DD"
  max: string; // today in the site's timezone
  onChange: (date: string) => void;
}

const pretty = (date: string) =>
  new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`)
  );

// "📅 Today" button (as in the design) that opens the browser's date picker
export default function DatePicker({ value, max, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);

  const open = () => {
    const el = input.current;
    if (!el) return;
    if (typeof el.showPicker === 'function') el.showPicker();
    else el.focus();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={open}
        aria-label={`Date: ${value === max ? 'Today' : pretty(value)}. Change date`}
        className="flex items-center gap-2 min-w-[9.5rem] h-9 px-3 border border-gray-300 rounded-md bg-white text-sm text-gray-900 hover:bg-gray-50"
      >
        <Calendar size={16} strokeWidth={1.7} aria-hidden="true" />
        {value === max ? 'Today' : pretty(value)}
      </button>
      <input
        ref={input}
        type="date"
        value={value}
        max={max}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="absolute inset-0 opacity-0 pointer-events-none"
      />
    </div>
  );
}
