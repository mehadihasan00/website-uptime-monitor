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

import { Suspense } from "react";
import { OAuthButtons } from "@/components/oauth-buttons";

type SearchParams = Promise<{ error?: string }>;

const PULSE =
  "M0 60H250l20-14 18 14h40l16-48 24 88 20-62 14 22h50l20-10 18 10H800";

// Reads searchParams (runtime data), so it lives inside its own Suspense boundary.
async function AuthError({ searchParams }: { searchParams: SearchParams }) {
  const { error } = await searchParams;
  if (!error) return null;

  return (
    <p
      role="alert"
      className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
    >
      Sign-in didn&rsquo;t finish. Choose a provider below to try again.
    </p>
  );
}

// Decorative preview with sample values, hidden from screen readers.
const SAMPLE = [
  ["example.com", "142 ms", 17],
  ["api.example.com/health", "89 ms", -1],
  ["shop.example.com", "231 ms", 6],
] as const;

function Preview() {
  return (
    <div aria-hidden="true" className="hidden lg:block">
      <p className="bg-gradient-to-br from-white via-emerald-100 to-emerald-400 bg-clip-text pb-2 text-5xl font-semibold leading-[1.1] tracking-tight text-transparent xl:text-6xl">
        Every second of uptime, in plain sight.
      </p>
      <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-3 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <p className="px-3 py-2 text-xs text-emerald-200/60">Sample preview</p>
        {SAMPLE.map(([name, ms, blip]) => (
          <div key={name} className="mt-1 rounded-2xl border border-white/5 bg-neutral-900/80 px-4 py-4">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2.5 font-medium">
                <span className="size-2 rounded-full bg-emerald-400 " />
                {name}
              </span>
              <span className="tabular-nums text-emerald-200/70">{ms}</span>
            </div>
            <div className="mt-3 flex h-6 gap-[3px]">
              {Array.from({ length: 32 }, (_, i) => (
                <span key={i} className={`flex-1 rounded-full ${i === blip ? "bg-amber-300" : "bg-gradient-to-t from-emerald-600 to-emerald-300"}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-neutral-950 px-4 py-10 font-[family-name:var(--font-geist-sans)] text-white [color-scheme:dark]">
      {/* glow and grid backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
        <div className="absolute left-1/2 top-[-12rem] size-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[130px]" />
        <div className="absolute bottom-[-14rem] right-[-8rem] size-[32rem] rounded-full bg-teal-700/10 blur-[130px]" />
        <svg viewBox="0 0 800 120" preserveAspectRatio="none" className="absolute inset-x-0 top-1/2 h-48 w-full -translate-y-1/2 text-emerald-400 opacity-15" fill="none" stroke="currentColor" strokeWidth="2">
          <path d={PULSE} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>

      <div className="grid w-full max-w-6xl items-center justify-items-center gap-16 lg:grid-cols-[1.15fr_1fr]">
      <Preview />

      <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-white/25 via-white/10 to-white/5 p-px shadow-2xl shadow-black/50">
        <div className="flex flex-col gap-7 rounded-[calc(1.5rem-1px)] bg-neutral-900/90 px-6 py-12 backdrop-blur-xl sm:px-10">
          <div className="text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-black/30">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12h4l3-7 4 14 3-7h4" />
              </svg>
            </span>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight">Uptime Monitor</h1>
            <p className="mt-2 text-slate-400">
              Sign in to watch your sites and APIs.
            </p>
          </div>

          <Suspense fallback={null}>
            <AuthError searchParams={searchParams} />
          </Suspense>

          <OAuthButtons />

          <p className="border-t border-white/10 pt-5 text-center text-sm text-slate-500">
            Get alerts on Discord or Telegram when something goes down.
          </p>
        </div>
      </div>
      </div>
    </main>
  );
}
