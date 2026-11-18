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

export type Status = "unknown" | "up" | "down";
export type Transition = "went_down" | "recovered" | null;

type Prev = { status: Status; consecutiveFailures: number; threshold: number };
type Next = {
  status: Status;
  consecutiveFailures: number;
  transition: Transition;
};

/**
 * One success -> UP. DOWN only after `threshold` consecutive failures.
 * A transition is reported only when the state really flips (no repeat alerts).
 */
export function nextState(prev: Prev, ok: boolean): Next {
  if (ok) {
    return {
      status: "up",
      consecutiveFailures: 0,
      transition: prev.status === "down" ? "recovered" : null,
    };
  }

  const failures = prev.consecutiveFailures + 1;

  if (failures >= prev.threshold) {
    return {
      status: "down",
      consecutiveFailures: failures,
      transition: prev.status === "down" ? null : "went_down",
    };
  }

  return {
    status: prev.status,
    consecutiveFailures: failures,
    transition: null,
  };
}
