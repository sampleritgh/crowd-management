import { api } from './client';
import { mockAnalyticsApi } from './mock';
import type {
  AnalyticsRequest,
  DemographicsResponse,
  DwellResponse,
  EntryExitResponse,
  FootfallResponse,
  LoginResponse,
  OccupancyResponse,
  Site,
} from '../types';

export type EntryExitRequest = AnalyticsRequest & { pageNumber: number; pageSize: number };

export const authApi = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { email, password }).then((r) => r.data),
};

export const sitesApi = {
  list: () => api.get<Site[]>('/sites').then((r) => r.data),
};

const realAnalyticsApi = {
  footfall: (body: AnalyticsRequest) =>
    api.post<FootfallResponse>('/analytics/footfall', body).then((r) => r.data),

  dwell: (body: AnalyticsRequest) =>
    api.post<DwellResponse>('/analytics/dwell', body).then((r) => r.data),

  occupancy: (body: AnalyticsRequest) =>
    api.post<OccupancyResponse>('/analytics/occupancy', body).then((r) => r.data),

  demographics: (body: AnalyticsRequest) =>
    api.post<DemographicsResponse>('/analytics/demographics', body).then((r) => r.data),

  entryExit: (body: EntryExitRequest) =>
    api.post<EntryExitResponse>('/analytics/entry-exit', body).then((r) => r.data),
};

// The staging server currently returns empty analytics. For local demos only,
// VITE_USE_MOCK=true swaps in generated data with the same shapes (off by default).
export const isMockMode = import.meta.env.VITE_USE_MOCK === 'true';

export const analyticsApi: typeof realAnalyticsApi = isMockMode
  ? mockAnalyticsApi
  : realAnalyticsApi;
