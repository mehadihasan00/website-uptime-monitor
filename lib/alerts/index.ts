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

import { sendDiscord } from "./discord";
import { sendTelegram } from "./telegram";

export type AlertEvent = {
  kind: "down" | "recovered";
  siteName: string;
  baseUrl: string;
  path: string;
  error?: string | null;
};

export async function sendAlert(event: AlertEvent): Promise<void> {
  const target = `${event.siteName} ${event.path}`;
  const url = `${event.baseUrl.replace(/\/+$/, "")}${event.path}`;

  const text =
    event.kind === "down"
      ? `🔴 DOWN: ${target}\n${url}\nReason: ${event.error ?? "unknown"}`
      : `🟢 RECOVERED: ${target}\n${url}`;

  // every channel is optional (skipped when its env vars are missing);
  // one failing channel must never break the check run or the other channels
  const results = await Promise.allSettled([
    sendTelegram(text),
    sendDiscord(event),
  ]);
  results.forEach((r) => {
    if (r.status === "rejected") console.error("[alert]", r.reason);
  });
}
