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

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { secondaryButton } from "@/components/ui/styles";

type Props = {
  message: string;
  title?: string;
  confirmLabel?: string;
  className?: string;
  children: React.ReactNode;
};

/**
 * Delete button with a themed confirmation modal (Radix AlertDialog).
 * Place it inside a <form action={...}>: confirming submits that form.
 */
export function ConfirmButton({
  message,
  title = "Are you sure?",
  confirmLabel = "Delete",
  className = "",
  children,
}: Props) {
  const { pending } = useFormStatus(); // true while the delete action runs
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <button
          ref={triggerRef}
          type="button"
          disabled={pending}
          className={`${className} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {pending ? "Deleting…" : children}
        </button>
      </AlertDialog.Trigger>

      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-xl border border-neutral-200 bg-white p-5 text-neutral-900 shadow-xl dark:border-emerald-400/20 dark:bg-neutral-900 dark:text-neutral-100">
          <AlertDialog.Title className="text-lg font-semibold">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            {message}
          </AlertDialog.Description>

          <div className="mt-5 flex justify-end gap-2">
            <AlertDialog.Cancel className={`${secondaryButton} min-h-10`}>
              Cancel
            </AlertDialog.Cancel>
            <AlertDialog.Action
              onClick={() =>
                triggerRef.current?.closest("form")?.requestSubmit()
              }
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {confirmLabel}
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
