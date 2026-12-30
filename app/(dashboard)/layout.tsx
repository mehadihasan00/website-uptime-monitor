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
import { ActiveNavLinks, NavLinks } from "@/components/nav-links";
import { secondaryButton } from "@/components/ui/styles";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-emerald-400/15 bg-neutral-950/80 backdrop-blur">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-1 px-4 py-3 text-sm sm:px-6">
          <span className="mr-3 flex items-center gap-2 font-semibold">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-emerald-400" />
            <span className="hidden sm:inline">Uptime Monitor</span>
          </span>
          <Suspense fallback={<NavLinks />}>
            <ActiveNavLinks />
          </Suspense>
          <form action="/auth/signout" method="post" className="ml-auto">
            <button className={secondaryButton}>Sign out</button>
          </form>
        </nav>
      </header>
      {children}
    </div>
  );
}
