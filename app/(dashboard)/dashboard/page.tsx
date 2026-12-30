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
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/get-user";
import { primaryButton } from "@/components/ui/styles";

async function Summary() {
  const user = await getUser(); // also marks the rest as request-time

  const supabase = await createClient();
  const { data } = await supabase
    .from("endpoints")
    .select("id, path, current_status, is_active, site_id, sites(name)");

  const rows = data ?? [];
  const active = rows.filter((r) => r.is_active);
  const down = active.filter((r) => r.current_status === "down");
  const up = active.filter((r) => r.current_status === "up").length;
  const headline =
    down.length > 0
      ? `${down.length} endpoint${down.length === 1 ? " is" : "s are"} down`
      : active.length === 0
        ? "Nothing is being monitored"
        : up === active.length
          ? "All systems are up"
          : "Waiting for first results";
  const tone =
    down.length > 0
      ? "border-red-500/50 bg-neutral-900"
      : "border-emerald-400/40 bg-neutral-900";
  const stats = [
    { label: "Endpoints", value: rows.length, color: "text-white" },
    { label: "Up", value: up, color: "text-emerald-300" },
    { label: "Down", value: down.length, color: "text-red-300" },
    { label: "Paused", value: rows.length - active.length, color: "text-amber-300" },
  ];

  return (
    <>
      <section className={`mt-6 rounded-2xl border p-6 sm:p-8 ${tone}`}>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-4xl">{headline}</h2>
        <p className="mt-2 text-sm text-neutral-400">Signed in as {user?.email}</p>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-emerald-400/15 bg-neutral-900/70 p-5">
            <p className="text-sm text-neutral-400">{s.label}</p>
            <p className={`mt-2 text-4xl font-semibold tabular-nums ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {down.length > 0 && (
        <ul className="mt-4 divide-y divide-emerald-400/15 rounded-2xl border border-emerald-400/15 bg-neutral-900/70">
          {down.map((r) => (
            <li key={r.id}>
              <Link
                href={`/sites/${r.site_id}/endpoints/${r.id}`}
                className="flex flex-wrap items-center gap-3 px-5 py-4 hover:bg-neutral-800/60"
              >
                <span aria-hidden="true" className="size-2 rounded-full bg-red-400" />
                <span className="font-medium">{r.sites?.name}</span>
                <span className="break-all font-mono text-sm text-neutral-400">{r.path}</span>
                <span className="ml-auto text-sm text-emerald-300">View details</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold sm:text-2xl">Dashboard</h1>
        <Link href="/sites" className={primaryButton}>
          Manage sites
        </Link>
      </div>

      <Suspense
        fallback={<div role="status" aria-label="Loading" className="mt-6 h-32 animate-pulse rounded-2xl bg-neutral-900" />}
      >
        <Summary />
      </Suspense>
    </main>
  );
}
