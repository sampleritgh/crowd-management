import { api } from './client';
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

export const authApi = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { email, password }).then((r) => r.data),
};

export const sitesApi = {
  list: () => api.get<Site[]>('/sites').then((r) => r.data),
};

export const analyticsApi = {
  footfall: (body: AnalyticsRequest) =>
    api.post<FootfallResponse>('/analytics/footfall', body).then((r) => r.data),

  dwell: (body: AnalyticsRequest) =>
    api.post<DwellResponse>('/analytics/dwell', body).then((r) => r.data),

  occupancy: (body: AnalyticsRequest) =>
    api.post<OccupancyResponse>('/analytics/occupancy', body).then((r) => r.data),

  demographics: (body: AnalyticsRequest) =>
    api.post<DemographicsResponse>('/analytics/demographics', body).then((r) => r.data),

  entryExit: (body: AnalyticsRequest & { pageNumber: number; pageSize: number }) =>
    api.post<EntryExitResponse>('/analytics/entry-exit', body).then((r) => r.data),
};