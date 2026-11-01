import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/get-user";
import { timeAgo } from "@/lib/format";
import { getViewPrefs } from "@/lib/view-prefs";
import { BackLink } from "@/components/back-link";
import { BarSettings } from "@/components/monitors/bar-settings";
import { SiteCard } from "@/components/monitors/site-card";
import type { Bucket, SiteView } from "@/components/monitors/types";
import { primaryButton } from "@/components/ui/styles";

type SearchParams = Promise<{ open?: string }>;
type RawBucket = { t: string; c: number; f: number };

async function SiteList({ searchParams }: { searchParams: SearchParams }) {
  const { open } = await searchParams;
  const user = await getUser(); // request-time from here on
  if (!user) redirect("/login");

  const prefs = await getViewPrefs();

  // the bar grid: the same epoch-aligned buckets the SQL function produces
  const barMs = prefs.barMinutes * 60_000;
  const lastStart = Math.floor(Date.now() / barMs) * barMs;
  const firstStart = lastStart - (prefs.bars - 1) * barMs;

  const supabase = await createClient();
  const [sitesRes, overviewRes, bucketsRes] = await Promise.all([
    supabase
      .from("sites")
      .select("*, endpoints(*)")
      .order("created_at", { ascending: false })
      .order("created_at", { referencedTable: "endpoints", ascending: true }),
    supabase.rpc("endpoints_overview"),
    supabase.rpc("endpoints_bucketed_results", {
      p_since: new Date(firstStart).toISOString(),
      p_bucket_minutes: prefs.barMinutes,
    }),
  ]);

  if (sitesRes.error) {
    return (
      <p role="alert" className="mt-6 text-sm text-red-600">
        Could not load sites.
      </p>
    );
  }

  const overview = new Map(
    (overviewRes.data ?? []).map((o) => [o.endpoint_id, o]),
  );

  const buckets = new Map<
    string,
    Map<number, { checks: number; failures: number }>
  >();
  for (const row of bucketsRes.data ?? []) {
    const list = (row.buckets ?? []) as unknown as RawBucket[];
    buckets.set(
      row.endpoint_id,
      new Map(
        list.map((b) => [
          new Date(b.t).getTime(),
          { checks: b.c, failures: b.f },
        ]),
      ),
    );
  }

  const sites: SiteView[] = (sitesRes.data ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    baseUrl: s.base_url,
    endpoints: (s.endpoints ?? []).map((e) => {
      const o = overview.get(e.id);
      const byStart = buckets.get(e.id);

      const bars: Bucket[] = Array.from({ length: prefs.bars }, (_, i) => {
        const start = firstStart + i * barMs;
        const v = byStart?.get(start);
        return {
          start,
          end: start + barMs,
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
        bars,
        windowChecks: bars.reduce((n, b) => n + b.checks, 0),
        windowFailures: bars.reduce((n, b) => n + b.failures, 0),
      };
    }),
  }));

  if (sites.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-neutral-300 p-8 text-center dark:border-neutral-700">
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
      <BarSettings prefs={prefs} open={open} />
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
