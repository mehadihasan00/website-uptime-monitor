"use client";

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
