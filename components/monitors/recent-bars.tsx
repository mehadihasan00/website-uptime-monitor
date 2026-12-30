"use client";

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

import { useIsClient } from "@/lib/use-is-client";
import type { Bucket } from "./types";

const fmt = (ms: number) =>
  new Date(ms).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function color(b: Bucket): string {
  if (b.checks === 0) return "bg-neutral-200 dark:bg-neutral-800"; // no data
  if (b.failures === 0) return "bg-emerald-400";
  return b.failures / b.checks >= 0.5 ? "bg-red-500" : "bg-amber-400";
}

function tooltip(b: Bucket): string {
  const range = `${fmt(b.start)} – ${fmt(b.end)}`;
  if (b.checks === 0) return `${range}: no data`;
  const up = Math.round((1 - b.failures / b.checks) * 1000) / 10;
  return `${range}: ${b.checks} check${b.checks === 1 ? "" : "s"}, ${b.failures} failed (${up}% up)`;
}

export function RecentBars({ bars }: { bars: Bucket[] }) {
  const isClient = useIsClient(); // tooltips use the viewer's timezone
  const withData = bars.filter((b) => b.checks > 0).length;
  const bad = bars.filter((b) => b.failures > 0).length;

  return (
    <div
      role="img"
      aria-label={`${bars.length} time slots, ${withData} with data, ${bad} with failures`}
      className="flex h-6 w-full items-stretch gap-px sm:w-72"
    >
      {bars.map((b) => (
        <span
          key={b.start}
          title={isClient ? tooltip(b) : undefined}
          className={`min-w-px flex-1 rounded-full ${color(b)}`}
        />
      ))}
    </div>
  );
}
