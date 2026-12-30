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

import { useEffect, useRef, useState } from "react";
import * as SelectPrimitive from "@radix-ui/react-select";

type Option = { value: string; label: string };

type Props = {
  name: string;
  options: Option[];
  defaultValue?: string;
  className?: string;
  "aria-label"?: string;
};

/**
 * Themed dropdown (Radix Select). Replaces the native <select>, whose popup
 * ignores our dark theme. Works inside <form action={...}>: the selected value
 * is submitted under `name`.
 */
export function Select({
  name,
  options,
  defaultValue,
  className = "w-full",
  ...rest
}: Props) {
  const initial = defaultValue ?? options[0]?.value ?? "";
  const [value, setValue] = useState(initial);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // follow form.reset() (e.g. after "Add endpoint" succeeds)
  useEffect(() => {
    const form = triggerRef.current?.closest("form");
    if (!form) return;
    const onReset = () => setValue(initial);
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [initial]);

  const label = options.find((o) => o.value === value)?.label ?? "";

  return (
    <SelectPrimitive.Root name={name} value={value} onValueChange={setValue}>
      <SelectPrimitive.Trigger
        ref={triggerRef}
        aria-label={rest["aria-label"]}
        className={`flex min-h-10 items-center justify-between gap-2 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-1 data-[state=open]:border-neutral-500 dark:border-emerald-400/20 dark:data-[state=open]:border-neutral-400 ${className}`}
      >
        {/* explicit label so the server-rendered HTML already shows the value */}
        <SelectPrimitive.Value>{label}</SelectPrimitive.Value>
        <SelectPrimitive.Icon asChild>
          <span
            aria-hidden="true"
            className="mb-0.5 inline-block size-2 shrink-0 rotate-45 border-b-2 border-r-2 border-neutral-400"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className="z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-neutral-200 bg-white p-1 text-neutral-900 shadow-lg dark:border-emerald-400/20 dark:bg-neutral-900 dark:text-neutral-100"
        >
          <SelectPrimitive.Viewport>
            {options.map((o) => (
              <SelectPrimitive.Item
                key={o.value}
                value={o.value}
                className="relative flex min-h-9 cursor-pointer select-none items-center gap-3 rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-neutral-100 data-[state=checked]:font-medium dark:data-[highlighted]:bg-neutral-800"
              >
                <SelectPrimitive.ItemText>{o.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="ml-auto text-green-600 dark:text-green-400">
                  ✓
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
