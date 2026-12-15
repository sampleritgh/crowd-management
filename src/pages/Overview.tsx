import { useEffect, useState } from 'react';
import { sitesApi } from '../api/endpoints';
import { useAuth } from '../hooks/useAuth';
import type { Site } from '../types';

export default function Overview() {
  const { logout } = useAuth();
  const [sites, setSites] = useState<Site[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    sitesApi.list().then(setSites).catch(() => setError('Could not load sites'));
  }, []);

  return (
    <div className="p-6">
      <button onClick={logout} className="mb-4 px-3 py-1 bg-gray-200 rounded">
        Logout
      </button>
      {error && <p className="text-red-600">{error}</p>}
      <ul className="list-disc pl-6">
        {sites.map((s) => (
          <li key={s.siteId}>
            {s.name} — {s.city} ({s.timezone})
          </li>
        ))}
      </ul>
    </div>
  );
}