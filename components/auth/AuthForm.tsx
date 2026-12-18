"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/primitives";

export function AuthForm({
  mode,
  googleEnabled,
  initialError,
}: {
  mode: "login" | "register";
  googleEnabled: boolean;
  initialError?: string;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    initialError === "google"
      ? "Google sign-in isn't configured yet. Use email and password, or add Google OAuth credentials in Secrets."
      : "",
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login" ? { email, password } : { name, email, password },
        ),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Something went wrong. Try again.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error — check your connection and try again.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      {mode === "register" ? (
        <label className="block">
          <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
            Name
          </span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ada Lovelace"
            autoComplete="name"
            className="input-base"
            required
          />
        </label>
      ) : null}

      <label className="block">
        <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
          Email
        </span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className="input-base"
          required
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
          Password
        </span>
        <div className="relative">
          <input
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "register" ? "At least 8 characters" : "••••••••"}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            className="input-base pr-10"
            required
            minLength={mode === "register" ? 8 : undefined}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[rgb(var(--soft))] hover:text-[rgb(var(--ink))]"
            aria-label={show ? "Hide password" : "Show password"}
          >
            <Icon name={show ? "eye-off" : "eye"} className="h-4 w-4" />
          </button>
        </div>
      </label>

      {error ? (
        <p className="flex items-start gap-1.5 rounded-lg bg-rose-500/10 px-3 py-2 text-[0.75rem] leading-relaxed text-rose-300">
          <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : null}

      <Button type="submit" loading={loading} size="lg" className="w-full" icon="arrow-right">
        {mode === "login" ? "Sign in" : "Create account"}
      </Button>

      <div className="flex items-center gap-3 py-1">
        <span className="h-px flex-1 bg-[rgb(var(--line)/0.14)]" />
        <span className="text-[0.65rem] uppercase tracking-widest text-[rgb(var(--soft))]">or</span>
        <span className="h-px flex-1 bg-[rgb(var(--line)/0.14)]" />
      </div>

      <a
        href={googleEnabled ? "/api/auth/google" : "#"}
        onClick={(e) => {
          if (!googleEnabled) {
            e.preventDefault();
            setError(
              "Google sign-in isn't configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Secrets.",
            );
          }
        }}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[rgb(var(--line)/0.16)] text-[0.85rem] font-semibold text-[rgb(var(--ink))] transition hover:border-[rgb(var(--accent)/0.5)]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.4a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z"
          />
          <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.8V6.5H1.4a12 12 0 0 0 0 11l4-3.1Z" />
          <path
            fill="#EA4335"
            d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.4 6.5l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z"
          />
        </svg>
        Continue with Google
      </a>

      <p className="pt-1 text-center text-[0.75rem] text-[rgb(var(--soft))]">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href="/register" className="font-semibold text-[rgb(var(--accent))] hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[rgb(var(--accent))] hover:underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
