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

import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { runChecks } from "@/lib/monitor/run-checks";

// Reading request headers makes this handler dynamic by itself, so no
// `dynamic` segment config (it is not allowed with Cache Components).
export const maxDuration = 60;

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false; // never run unprotected

  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function handle(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await runChecks();
    return NextResponse.json({ ok: true, ...summary });
  } catch (error) {
    console.error("[cron/check]", error);
    return NextResponse.json(
      { ok: false, error: "Check run failed" },
      { status: 500 },
    );
  }
}

// pg_net sends POST; GET is handy for manual testing
export const GET = handle;
export const POST = handle;
