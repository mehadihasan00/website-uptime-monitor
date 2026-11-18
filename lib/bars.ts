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

const RETENTION_MINUTES = 43_200; // check history is kept for 30 days
const MAX_BARS = 72;

/**
 * Bar size follows the endpoint's check interval, so a bar never ends up empty
 * just because the checks are far apart:
 *   bar = 2 x interval, at least 1 hour, at most 30 days
 *   1 / 5 / 10 / 30 min -> 1 hour bars x 72 (3 days)
 *   1 day               -> 2 day bars  x 15 (30 days)
 */
export function barConfig(intervalMinutes: number) {
  const barMinutes = Math.min(
    RETENTION_MINUTES,
    Math.max(60, intervalMinutes * 2),
  );
  const bars = Math.max(
    1,
    Math.min(MAX_BARS, Math.floor(RETENTION_MINUTES / barMinutes)),
  );
  return { barMinutes, bars };
}
