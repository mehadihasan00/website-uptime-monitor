import { cookies } from "next/headers";

export const VIEW_COOKIE = "um_view";
export const MAX_BARS = 120;
export const MIN_BAR_MINUTES = 5;
export const MAX_BAR_MINUTES = 1440;

export const RANGE_OPTIONS = [
  { hours: 24, label: "24 hours" },
  { hours: 72, label: "3 days" },
  { hours: 168, label: "7 days" },
] as const;

/** Reads the saved bar settings (cookie) and works out the effective bar size. */
export async function getViewPrefs() {
  const raw = (await cookies()).get(VIEW_COOKIE)?.value;

  let rangeHours = 72; // default: last 3 days
  let requested = 60; // default: 1 bar = 60 minutes

  if (raw) {
    try {
      const p = JSON.parse(raw) as {
        rangeHours?: unknown;
        barMinutes?: unknown;
      };
      if (RANGE_OPTIONS.some((r) => r.hours === p.rangeHours)) {
        rangeHours = p.rangeHours as number;
      }
      if (
        typeof p.barMinutes === "number" &&
        Number.isInteger(p.barMinutes) &&
        p.barMinutes >= MIN_BAR_MINUTES &&
        p.barMinutes <= MAX_BAR_MINUTES
      ) {
        requested = p.barMinutes;
      }
    } catch {
      // ignore a broken cookie, defaults apply
    }
  }

  const rangeMinutes = rangeHours * 60;
  // never more than MAX_BARS bars: raise the bar size if needed
  const barMinutes = Math.max(requested, Math.ceil(rangeMinutes / MAX_BARS));
  const bars = Math.ceil(rangeMinutes / barMinutes);

  return {
    rangeHours,
    requestedBarMinutes: requested,
    barMinutes,
    bars,
    adjusted: barMinutes !== requested,
  };
}

export type ViewPrefs = Awaited<ReturnType<typeof getViewPrefs>>;
