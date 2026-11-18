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

import { Select } from "@/components/ui/select";
import { hintClass, inputClass, labelClass } from "@/components/ui/styles";
import { splitInterval } from "@/lib/interval";

export function IntervalField({ defaultMinutes }: { defaultMinutes: number }) {
  const { value, unit } = splitInterval(defaultMinutes);

  return (
    <div className={labelClass}>
      <span>Check every</span>
      <div className="flex gap-2">
        <input
          name="intervalValue"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          required
          defaultValue={value}
          aria-label="Check every, number"
          className={`${inputClass} min-h-10 min-w-0 flex-1`}
        />
        <Select
          name="intervalUnit"
          aria-label="Check every, unit"
          defaultValue={unit}
          options={[
            { value: "minutes", label: "Minutes" },
            { value: "hours", label: "Hours" },
            { value: "days", label: "Days" },
          ]}
          className="w-32 shrink-0"
        />
      </div>
      <span className={hintClass}>
        1 minute to 30 days, e.g. 10 minutes, 1 day, 3 days
      </span>
    </div>
  );
}
