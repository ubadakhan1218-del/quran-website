"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, Avatar, Progress } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/Toast";
import { useUser } from "@/components/shell/UserProvider";

const ACCENTS = ["violet", "cyan", "emerald", "amber", "rose"];

export function SettingsPanel({ aiReady }: { aiReady: boolean }) {
  const { user, usage, setUser } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  const [name, setName] = useState(user.name);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || "");
  const [saving, setSaving] = useState(false);

  const [feedback, setFeedback] = useState("");
  const [feedbackKind, setFeedbackKind] = useState("idea");
  const [sending, setSending] = useState(false);

  const persist = async (patch: Record<string, unknown>) => {
    const res = await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) setUser(patch as never);
    return res.ok;
  };

  const saveProfile = async () => {
    setSaving(true);
    const ok = await persist({ name, avatarUrl });
    setSaving(false);
    toast(ok ? "Profile saved." : "Could not save your profile.", ok ? "ok" : "error");
  };

  const setTheme = (theme: string) => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("nexus-theme", theme);
    persist({ theme });
  };

  const setAccent = (accent: string) => {
    document.documentElement.dataset.accent = accent;
    localStorage.setItem("nexus-accent", accent);
    persist({ accent });
  };

  const sendFeedback = async () => {
    if (feedback.trim().length < 4) return;
    setSending(true);
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: feedbackKind, message: feedback }),
    });
    setSending(false);
    if (res.ok) {
      setFeedback("");
      toast("Thanks — feedback sent to the team.");
    } else {
      toast("Could not send that feedback.", "error");
    }
  };

  const signOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-4">
        <div className="glass rounded-2xl p-4">
          <p className="mb-3 font-display text-sm font-semibold">Profile</p>
          <div className="mb-3 flex items-center gap-3">
            <Avatar name={name || user.name} src={avatarUrl || null} size={48} />
            <div className="min-w-0">
              <p className="truncate text-[0.85rem] font-semibold">{user.email}</p>
              <p className="text-[0.7rem] text-[rgb(var(--soft))]">
                {user.provider === "google" ? "Signed in with Google" : "Email & password"} ·{" "}
                {user.role === "ADMIN" ? "Admin" : "Member"}
              </p>
            </div>
          </div>
          <label className="block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Display name
            </span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input-base" />
          </label>
          <label className="mt-3 block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Avatar URL
            </span>
            <input
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://…"
              className="input-base"
            />
          </label>
          <Button className="mt-3" onClick={saveProfile} loading={saving} icon="save">
            Save profile
          </Button>
        </div>

        <div className="glass rounded-2xl p-4">
          <p className="mb-3 font-display text-sm font-semibold">Appearance</p>
          <p className="mb-1.5 text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
            Theme
          </p>
          <div className="flex gap-2">
            {[
              { id: "dark", label: "Dark", icon: "moon" },
              { id: "light", label: "Light", icon: "sun" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[0.78rem] font-semibold transition ${
                  user.theme === t.id
                    ? "border-[rgb(var(--accent)/0.55)] bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--accent))]"
                    : "border-[rgb(var(--line)/0.16)] text-[rgb(var(--soft))]"
                }`}
              >
                <Icon name={t.icon} className="h-3.5 w-3.5" />
                {t.label}
              </button>
            ))}
          </div>

          <p className="mb-1.5 mt-4 text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
            Accent colour
          </p>
          <div className="flex gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a}
                onClick={() => setAccent(a)}
                aria-label={`Accent ${a}`}
                className={`h-8 w-8 rounded-full border-2 transition ${
                  user.accent === a ? "border-[rgb(var(--ink))]" : "border-transparent"
                }`}
                style={{
                  background:
                    a === "violet"
                      ? "linear-gradient(135deg,#8b5cf6,#38bdf8)"
                      : a === "cyan"
                        ? "linear-gradient(135deg,#22d3ee,#818cf8)"
                        : a === "emerald"
                          ? "linear-gradient(135deg,#10b981,#38bdf8)"
                          : a === "amber"
                            ? "linear-gradient(135deg,#f59e0b,#f43f5e)"
                            : "linear-gradient(135deg,#f43f5e,#a855f7)",
                }}
              />
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-4">
          <p className="mb-2 font-display text-sm font-semibold">Send feedback</p>
          <div className="flex gap-1.5">
            {["idea", "bug", "praise"].map((k) => (
              <button
                key={k}
                onClick={() => setFeedbackKind(k)}
                className={`rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold capitalize transition ${
                  feedbackKind === k
                    ? "border-[rgb(var(--accent)/0.55)] bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--accent))]"
                    : "border-[rgb(var(--line)/0.14)] text-[rgb(var(--soft))]"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={3}
            placeholder="What's working, what's not, what you want next…"
            className="input-base mt-2 resize-y"
          />
          <Button className="mt-2" variant="soft" onClick={sendFeedback} loading={sending} icon="send">
            Send
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="glass rounded-2xl p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-display text-sm font-semibold">Subscription</p>
            <Badge tone="accent">{user.plan}</Badge>
          </div>
          <div className="mb-1 flex justify-between text-[0.7rem] text-[rgb(var(--soft))]">
            <span>AI runs today</span>
            <span>
              {usage.used}/{usage.limit === 100000 ? "∞" : usage.limit}
            </span>
          </div>
          <Progress value={usage.pct} />
          <Link
            href="/pricing"
            className="mt-3 flex h-9 items-center justify-center rounded-lg border border-[rgb(var(--line)/0.16)] text-[0.78rem] font-semibold transition hover:border-[rgb(var(--accent)/0.5)]"
          >
            Manage plan
          </Link>
        </div>

        <div className="glass rounded-2xl p-4">
          <p className="mb-2 font-display text-sm font-semibold">AI connection</p>
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${aiReady ? "bg-emerald-400" : "bg-amber-400"}`}
            />
            <p className="text-[0.8rem]">
              {aiReady ? "Connected — all studios live" : "Not connected — add an API key"}
            </p>
          </div>
          <p className="mt-2 text-[0.72rem] leading-relaxed text-[rgb(var(--soft))]">
            Keys live in the platform secret store and are read only on the server. The browser never
            sees them. Set <code className="rounded bg-[rgb(var(--ink)/0.08)] px-1">OPENAI_API_KEY</code>{" "}
            (or point <code className="rounded bg-[rgb(var(--ink)/0.08)] px-1">AI_BASE_URL</code> at any
            OpenAI-compatible provider).
          </p>
        </div>

        <div className="glass rounded-2xl p-4">
          <p className="mb-2 font-display text-sm font-semibold">Account</p>
          <ul className="space-y-1.5 text-[0.76rem] text-[rgb(var(--soft))]">
            <li className="flex justify-between">
              <span>Member since</span>
              <span className="text-[rgb(var(--ink))]">
                {new Date(user.createdAt as unknown as string).toLocaleDateString()}
              </span>
            </li>
            <li className="flex justify-between">
              <span>XP</span>
              <span className="text-[rgb(var(--ink))]">{user.xp}</span>
            </li>
            <li className="flex justify-between">
              <span>Streak</span>
              <span className="text-[rgb(var(--ink))]">{user.streak} days</span>
            </li>
          </ul>
          <button
            onClick={signOut}
            className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 text-[0.78rem] font-semibold text-rose-300 transition hover:bg-rose-500/10"
          >
            <Icon name="log-out" className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
