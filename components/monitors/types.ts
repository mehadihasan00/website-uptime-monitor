/** One bar = one time bucket (start/end in epoch ms). */
export type Bucket = {
  start: number;
  end: number;
  checks: number;
  failures: number;
};

export type EndpointView = {
  id: string;
  path: string;
  method: string;
  isActive: boolean;
  status: string;
  intervalMinutes: number;
  timeoutSeconds: number;
  expectedStatus: number;
  failureThreshold: number;
  keyword: string | null;
  lastChecked: string;
  // last 24h (expanded details)
  checks24h: number;
  uptime24h: number | null;
  avgMs24h: number | null;
  // selected range (bars + summary)
  barMinutes: number;
  bars: Bucket[];
  windowChecks: number;
  windowFailures: number;
};

export type SiteView = {
  id: string;
  name: string;
  baseUrl: string;
  endpoints: EndpointView[];
};
