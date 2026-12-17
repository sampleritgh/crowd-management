import { useEffect, useState, type ReactNode } from 'react';
import { SiteContext } from './site-context';
import { sitesApi } from '../api/endpoints';
import { getErrorMessage } from '../utils/errors';
import type { Site } from '../types';

const SITE_KEY = 'cm_site';

export default function SiteProvider({ children }: { children: ReactNode }) {
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    localStorage.getItem(SITE_KEY)
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load all sites once, when the dashboard opens
  useEffect(() => {
    sitesApi
      .list()
      .then(setSites)
      .catch((err) => setError(`Could not load sites. ${getErrorMessage(err)}`))
      .finally(() => setLoading(false));
  }, []);

  // The chosen site, or the first one if nothing was chosen yet
  const selectedSite = sites.find((s) => s.siteId === selectedId) ?? sites[0] ?? null;

  const selectSite = (siteId: string) => {
    localStorage.setItem(SITE_KEY, siteId);
    setSelectedId(siteId);
  };

  return (
    <SiteContext.Provider value={{ sites, selectedSite, selectSite, loading, error }}>
      {children}
    </SiteContext.Provider>
  );
}
