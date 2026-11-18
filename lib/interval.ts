/*
 * Uptime Monitor - A website and API uptime monitor
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

// Shared by server actions and client forms (no server-only imports here).

export const INTERVAL_UNITS = { minutes: 1, hours: 60, days: 1440 } as const;
export type IntervalUnit = keyof typeof INTERVAL_UNITS;

export const MAX_INTERVAL_MINUTES = 43_200; // 30 days

/** "10" + "minutes" -> 10, "3" + "days" -> 4320. NaN when either part is invalid. */
export function intervalToMinutes(
  value: FormDataEntryValue | null,
  unit: FormDataEntryValue | null,
): number {
  const n = typeof value === "string" ? Number(value) : NaN;
  const factor =
    typeof unit === "string" && Object.hasOwn(INTERVAL_UNITS, unit)
      ? INTERVAL_UNITS[unit as IntervalUnit]
      : NaN;
  return n * factor;
}

/** Picks the largest unit that divides evenly: 4320 -> 3 days, 120 -> 2 hours. */
export function splitInterval(minutes: number): {
  value: number;
  unit: IntervalUnit;
} {
  if (minutes % 1440 === 0) return { value: minutes / 1440, unit: "days" };
  if (minutes % 60 === 0) return { value: minutes / 60, unit: "hours" };
  return { value: minutes, unit: "minutes" };
}

export function formatInterval(minutes: number): string {
  const { value, unit } = splitInterval(minutes);
  const label =
    unit === "minutes"
      ? "min"
      : unit === "hours"
        ? value === 1
          ? "hour"
          : "hours"
        : value === 1
          ? "day"
          : "days";
  return `${value} ${label}`;
}
