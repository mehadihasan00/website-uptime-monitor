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

import { BackLink } from "@/components/back-link";
import { SiteForm } from "@/components/site-form";

export default function NewSitePage() {
  return (
    <main className="mx-auto max-w-lg px-4 py-8 sm:px-6">
      <BackLink href="/sites">Sites</BackLink>
      <h1 className="mt-2 text-xl font-semibold sm:text-2xl">Add site</h1>
      <div className="mt-6 rounded-2xl border border-emerald-400/15 bg-neutral-900/70 p-6">
        <SiteForm />
      </div>
    </main>
  );
}
