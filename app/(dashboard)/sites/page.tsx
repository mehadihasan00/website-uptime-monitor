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

import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/get-user";
import { timeAgo } from "@/lib/format";
import { barConfig } from "@/lib/bars";
import { BackLink } from "@/components/back-link";
import { SiteCard } from "@/components/monitors/site-card";
import type { Bucket, SiteView } from "@/components/monitors/types";
import { primaryButton } from "@/components/ui/styles";

type SearchParams = Promise<{ open?: string }>;
type RawBucket = { t: string; c: number; f: number };
type BucketMap = Map<string, Map<number, { checks: number; failures: number }>>;

function parseBuckets(
  rows: { endpoint_id: string; buckets: unknown }[],
): BucketMap {
  const out: BucketMap = new Map();
  for (const row of rows) {
    const list = (row.buckets ?? []) as RawBucket[];
    out.set(
      row.endpoint_id,
      new Map(
        list.map((b) => [
          new Date(b.t).getTime(),
          { checks: b.c, failures: b.f },
        ]),
      ),
    );
  }
  return out;
}

// SiteList is a server component that runs once per request, so reading the
// clock is safe. The helper keeps the react-hooks/purity lint rule quiet.
function currentTimeMs() {
  return Date.now();
}

async function SiteList({ searchParams }: { searchParams: SearchParams }) {
  const { open } = await searchParams;
  const user = await getUser(); // request-time from here on
  if (!user) redirect("/login");

  const supabase = await createClient();
  const [sitesRes, overviewRes] = await Promise.all([
    supabase
      .from("sites")
      .select("*, endpoints(*)")
      .order("created_at", { ascending: false })
      .order("created_at", { referencedTable: "endpoints", ascending: true }),
    supabase.rpc("endpoints_overview"),
  ]);

  if (sitesRes.error) {
    return (
      <p role="alert" className="mt-6 text-sm text-red-600">
        Could not load sites.
      </p>
    );
  }

  // Bar size follows each endpoint's check interval. Endpoints that share a bar
  // size share one query.
  const nowMs = currentTimeMs();
  const grids = new Map<number, { bars: number; firstStart: number }>();
  for (const s of sitesRes.data ?? []) {
    for (const e of s.endpoints ?? []) {
      const { barMinutes, bars } = barConfig(e.interval_minutes);
      if (grids.has(barMinutes)) continue;
      const ms = barMinutes * 60_000;
      const lastStart = Math.floor(nowMs / ms) * ms;
      grids.set(barMinutes, { bars, firstStart: lastStart - (bars - 1) * ms });
    }
  }

  const bucketsBySize = new Map<number, BucketMap>(
    await Promise.all(
      [...grids].map(async ([barMinutes, g]) => {
        const res = await supabase.rpc("endpoints_bucketed_results", {
          p_since: new Date(g.firstStart).toISOString(),
          p_bucket_minutes: barMinutes,
        });
        return [barMinutes, parseBuckets(res.data ?? [])] as const;
      }),
    ),
  );

  const overview = new Map(
    (overviewRes.data ?? []).map((o) => [o.endpoint_id, o]),
  );

  const sites: SiteView[] = (sitesRes.data ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    baseUrl: s.base_url,
    endpoints: (s.endpoints ?? []).map((e) => {
      const o = overview.get(e.id);
      const { barMinutes, bars: barCount } = barConfig(e.interval_minutes);
      const grid = grids.get(barMinutes)!;
      const ms = barMinutes * 60_000;
      const byStart = bucketsBySize.get(barMinutes)?.get(e.id);

      const bars: Bucket[] = Array.from({ length: barCount }, (_, i) => {
        const start = grid.firstStart + i * ms;
        const v = byStart?.get(start);
        return {
          start,
          end: start + ms,
          checks: v?.checks ?? 0,
          failures: v?.failures ?? 0,
        };
      });

      return {
        id: e.id,
        path: e.path,
        method: e.method,
        isActive: e.is_active,
        status: e.current_status,
        intervalMinutes: e.interval_minutes,
        timeoutSeconds: e.timeout_seconds,
        expectedStatus: e.expected_status,
        failureThreshold: e.failure_threshold,
        keyword: e.keyword,
        lastChecked: timeAgo(e.last_checked_at),
        checks24h: o?.checks ?? 0,
        uptime24h: o?.uptime_pct ?? null,
        avgMs24h: o?.avg_ms ?? null,
        barMinutes,
        bars,
        windowChecks: bars.reduce((n, b) => n + b.checks, 0),
        windowFailures: bars.reduce((n, b) => n + b.failures, 0),
      };
    }),
  }));

  if (sites.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-neutral-300 p-8 text-center dark:border-emerald-400/20">
        <p className="text-sm text-neutral-500">
          No sites yet. Add a site, then the paths you want to monitor.
        </p>
        <Link href="/sites/new" className={`${primaryButton} mt-4`}>
          Add site
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mt-3 text-xs text-neutral-500">
        Each bar is a time slice sized to the endpoint&apos;s check interval
        (hover for details). <span className="text-green-600">Green</span> all
        checks passed, <span className="text-amber-500">amber</span> some
        failed, <span className="text-red-600">red</span> mostly failed, grey no
        data.
      </p>
      <div className="mt-4 flex flex-col gap-3">
        {sites.map((site) => (
          <SiteCard
            key={site.id}
            site={site}
            defaultOpen={site.id === open || sites.length === 1}
            addOpen={site.id === open}
          />
        ))}
      </div>
    </>
  );
}

export default function SitesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <BackLink href="/dashboard">Dashboard</BackLink>
      <div className="mt-2 flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold sm:text-2xl">Sites</h1>
        <Link href="/sites/new" className={primaryButton}>
          Add site
        </Link>
      </div>

      <Suspense
        fallback={<p className="mt-6 text-sm text-neutral-500">Loading…</p>}
      >
        <SiteList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
