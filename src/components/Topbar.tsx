import { useState } from 'react';
import { Bell, ChevronDown, MapPin, UserRound } from 'lucide-react';
import { useSite } from '../hooks/useSite';
import { useLive } from '../hooks/useLive';
import AlertsPanel from './AlertsPanel';

export default function Topbar() {
  const { sites, selectedSite, selectSite, loading } = useSite();
  const { connected, alerts, unreadCount, markAllRead } = useLive();
  const [panelOpen, setPanelOpen] = useState(false);
  const [newInPanel, setNewInPanel] = useState(0);
  const [lang, setLang] = useState<'en' | 'ar'>('en');

  const openPanel = () => {
    setNewInPanel(unreadCount); // highlight the alerts that are new since last time
    markAllRead();
    setPanelOpen(true);
  };

  return (
    <header className="h-16 shrink-0 bg-white flex items-center gap-4 px-4 md:px-5 shadow-[0_1px_0_rgba(0,0,0,0.06)]">
      <p className="hidden sm:block text-[17px] font-medium text-gray-900 whitespace-nowrap">Crowd Solutions</p>
      <span className="hidden sm:block h-6 w-px bg-gray-300" aria-hidden="true" />

      <div className="relative min-w-0">
        <label htmlFor="site-select" className="sr-only">
          Select site
        </label>
        <MapPin
          size={15}
          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-800"
          aria-hidden="true"
        />
        <select
          id="site-select"
          value={selectedSite?.siteId ?? ''}
          onChange={(e) => selectSite(e.target.value)}
          disabled={loading || sites.length === 0}
          className="appearance-none min-w-0 max-w-[55vw] sm:max-w-xs border border-gray-300 rounded-md pl-8 pr-8 py-1.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand"
        >
          {loading && <option>Loading sites…</option>}
          {sites.map((s) => (
            <option key={s.siteId} value={s.siteId}>
              {s.name}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-700"
          aria-hidden="true"
        />
      </div>

      <div className="ml-auto flex items-center gap-4">
        <div className="hidden sm:flex items-center rounded-full border border-gray-200 p-0.5" role="group" aria-label="Language">
          <button
            type="button"
            onClick={() => setLang('en')}
            aria-pressed={lang === 'en'}
            className={`h-7 w-7 rounded-full text-xs ${lang === 'en' ? 'bg-brand text-white' : 'text-gray-700'}`}
          >
            En
          </button>
          <button
            type="button"
            onClick={() => setLang('ar')}
            aria-pressed={lang === 'ar'}
            className={`h-7 w-7 rounded-full text-sm ${lang === 'ar' ? 'bg-brand text-white' : 'text-gray-700'}`}
          >
            ع
          </button>
        </div>

        <button
          type="button"
          onClick={openPanel}
          aria-label={`Alerts${unreadCount ? `, ${unreadCount} new` : ''}${connected ? '' : ' (live updates offline)'}`}
          title={connected ? 'Live alerts' : 'Live updates not connected'}
          className="relative p-1.5 rounded-full hover:bg-gray-100 text-gray-800"
        >
          <Bell size={21} strokeWidth={1.7} />
          {unreadCount > 0 && (
            <span className="absolute top-0.5 right-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" aria-hidden="true" />
          )}
        </button>

        <span
          className="h-8 w-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center"
          aria-label="User profile"
          role="img"
        >
          <UserRound size={18} />
        </span>
      </div>

      {panelOpen && (
        <AlertsPanel
          alerts={alerts}
          newCount={newInPanel}
          timeZone={selectedSite?.timezone ?? 'UTC'}
          onClose={() => setPanelOpen(false)}
        />
      )}
    </header>
  );
}
