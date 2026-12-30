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

import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { createClient } from "@/lib/supabase/client";

type Provider = "google" | "github";

const PROVIDERS: { id: Provider; label: string }[] = [
  { id: "google", label: "Continue with Google" },
  { id: "github", label: "Continue with GitHub" },
];

// Icons are rendered directly (no dynamic component variable), which keeps
// the JSX props fully typed by react-icons.
function ProviderIcon({ provider }: { provider: Provider }) {
  const className = "size-5 shrink-0";

  if (provider === "google") {
    return <FcGoogle className={className} aria-hidden />;
  }
  return <FaGithub className={className} aria-hidden />;
}

export function OAuthButtons() {
  const [loading, setLoading] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function signIn(provider: Provider) {
    setLoading(provider);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });

    // on success the browser navigates away, so only handle failure here
    if (error) {
      setError(error.message);
      setLoading(null);
    }
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {PROVIDERS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => signIn(id)}
          disabled={loading !== null}
          className={`flex min-h-13 w-full items-center justify-center gap-3 rounded-xl border px-4 py-3.5 font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-not-allowed disabled:opacity-60 ${
            id === "google"
              ? "border-white bg-white text-neutral-900 shadow-lg shadow-black/30 hover:bg-emerald-50"
              : "border-emerald-300/20 bg-gradient-to-b from-white/10 to-white/[0.03] text-white hover:border-emerald-400/70"
          }`}
        >
          {loading === id ? (
            <span
              aria-hidden
              className="size-5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
          ) : (
            <ProviderIcon provider={id} />
          )}
          <span>{loading === id ? "Redirecting…" : label}</span>
        </button>
      ))}

      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
