import { createContext } from 'react';
import type { Site } from '../types';

export interface SiteContextValue {
  sites: Site[];
  selectedSite: Site | null;
  selectSite: (siteId: string) => void;
  loading: boolean;
  error: string;
}

export const SiteContext = createContext<SiteContextValue | null>(null);
