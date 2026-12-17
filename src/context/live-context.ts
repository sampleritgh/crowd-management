import { createContext } from 'react';
import type { LiveAlert } from '../types';

export interface LiveContextValue {
  connected: boolean;
  alerts: LiveAlert[];
  unreadCount: number;
  markAllRead: () => void;
  liveOccupancy: Record<string, number>; // latest live count per siteId
}

export const LiveContext = createContext<LiveContextValue | null>(null);
