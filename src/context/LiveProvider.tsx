import { useEffect, useState, type ReactNode } from 'react';
import { io } from 'socket.io-client';
import { LiveContext } from './live-context';
import { TOKEN_KEY } from '../api/client';
import type { LiveAlert } from '../types';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_BASE_URL;
const MAX_ALERTS = 50;

type Payload = Record<string, unknown>;

// The server's exact payload shape isn't documented, so read the common field names safely
const pickString = (p: Payload, keys: string[]) => {
  for (const k of keys) if (typeof p[k] === 'string' && p[k]) return p[k] as string;
  return null;
};
const pickNumber = (p: Payload, keys: string[]) => {
  for (const k of keys) if (typeof p[k] === 'number') return p[k] as number;
  return null;
};

// Turns the server's alert payload into { title: "Ahmad Entered", zoneName, severity, time }
function toAlert(raw: unknown): LiveAlert {
  const p: Payload = typeof raw === 'object' && raw !== null ? (raw as Payload) : { message: String(raw) };
  const time = pickNumber(p, ['ts', 'utc', 'timestamp', 'time']) ?? Date.now();
  const name = pickString(p, ['personName', 'name', 'visitorName']);
  const action = (pickString(p, ['actionType', 'action', 'eventType', 'type', 'direction']) ?? '').toLowerCase();
  const verb = action.startsWith('exit') ? 'Exited' : action.startsWith('entr') ? 'Entered' : '';
  const title =
    name && verb
      ? `${name} ${verb}`
      : (pickString(p, ['message', 'title', 'description']) ?? (verb ? `Someone ${verb.toLowerCase()}` : 'New alert'));
  return {
    id: `${time}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    zoneName: pickString(p, ['zoneName', 'zone', 'zoneId']),
    severity: (pickString(p, ['severity', 'level']) ?? 'low').toLowerCase(),
    siteId: pickString(p, ['siteId']),
    time,
  };
}

export default function LiveProvider({ children }: { children: ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [alerts, setAlerts] = useState<LiveAlert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [liveOccupancy, setLiveOccupancy] = useState<Record<string, number>>({});

  // One Socket.IO connection for the whole dashboard; closed when the user logs out
  useEffect(() => {
    if (!SOCKET_URL) return;
    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      auth: { token: localStorage.getItem(TOKEN_KEY) },
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setConnected(false));

    // In development, print every event so the payload format can be checked in the browser console
    if (import.meta.env.DEV) {
      socket.onAny((event: string, payload: unknown) => console.debug('[socket]', event, payload));
    }

    socket.on('alert', (raw: unknown) => {
      const alert = toAlert(raw);
      setAlerts((prev) => [alert, ...prev].slice(0, MAX_ALERTS));
      setUnreadCount((n) => n + 1);
    });

    socket.on('live_occupancy', (raw: unknown) => {
      if (typeof raw !== 'object' || raw === null) return;
      const p = raw as Payload;
      const siteId = pickString(p, ['siteId']);
      // Server sends e.g. { siteId, siteOccupancy, zoneId, zoneOccupancy, genderCount, ts }
      const count = pickNumber(p, ['siteOccupancy', 'occupancy', 'liveOccupancy', 'count', 'value']);
      if (siteId && count !== null) {
        setLiveOccupancy((prev) => ({ ...prev, [siteId]: count }));
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <LiveContext.Provider
      value={{
        connected,
        alerts,
        unreadCount,
        markAllRead: () => setUnreadCount(0),
        liveOccupancy,
      }}
    >
      {children}
    </LiveContext.Provider>
  );
}
