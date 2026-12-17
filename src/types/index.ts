export interface LoginResponse {
  token: string;
}

export interface Zone {
  zoneId: string;
  name: string;
  securityLevel: string;
}

export interface Site {
  siteId: string;
  name: string;
  city: string;
  country: string;
  timezone: string;
  zones: Zone[];
}

export interface AnalyticsRequest {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}

interface RangeInfo {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}

export interface FootfallResponse extends RangeInfo {
  footfall: number;
}

export interface DwellResponse extends RangeInfo {
  avgDwellMinutes: number;
  dwellRecords: number;
}

export interface OccupancyBucket {
  utc: number;
  local: string;
  avg: number;
}

export interface OccupancyResponse extends RangeInfo {
  timezone: string;
  buckets: OccupancyBucket[];
}

export interface DemographicsBucket {
  utc: number;
  local: string;
  male: number;
  female: number;
}

export interface DemographicsResponse extends RangeInfo {
  timezone: string;
  buckets: DemographicsBucket[];
}

export interface EntryRecord {
  personId: string;
  personName: string;
  zoneId: string;
  zoneName: string;
  severity: string;
  entryUtc: number;
  entryLocal: string;
  exitUtc: number | null;
  exitLocal: string | null;
  dwellMinutes: number | null;
}

export interface EntryExitResponse {
  siteId: string;
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: EntryRecord[];
}

// One alert pushed by the server over Socket.IO (shape normalised on our side)
export interface LiveAlert {
  id: string;
  title: string; // e.g. "Ahmad Entered"
  zoneName: string | null;
  severity: string; // "high" | "medium" | "low" | ...
  siteId: string | null;
  time: number;
}

// Entry/exit record; gender is read if the backend includes it (not in the current Swagger schema)
export type EntryRecordWithGender = EntryRecord & { gender?: string | null; sex?: string | null };
