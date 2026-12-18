"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Badge, Progress, SectionTitle, Stat } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/Toast";
import { timeAgo } from "@/lib/utils";

type Stats = {
  totals: {
    users: number;
    newUsers: number;
    runsToday: number;
    runsWeek: number;
    errorsWeek: number;
    feedbackOpen: number;
    documents: number;
    conversations: number;
    avgLatency: number;
  };
  byKind: { kind: string; count: number }[];
  byPlan: { plan: string; count: number }[];
  recentRuns: {
    id: string;
    kind: string;
    model: string;
    tokens: number;
    latencyMs: number;
    status: string;
    createdAt: string;
    user: { name: string; email: string };
  }[];
  recentErrors: {
    id: string;
    kind: string;
    error: string | null;
    createdAt: string;
    user: { email: string };
  }[];
};

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  xp: number;
  streak: number;
  provider: string;
  createdAt: string;
  _count: { runs: number; conversations: number };
};

export function AdminDashboard() {
  const { toast } = useToast();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (res.ok) setStats(await res.json());
    } catch {
      /* ignore */
    }
  };

  const loadUsers = async (q = "") => {
    try {
      const res = await fetch(`/api/admin/users${q ? `?q=${encodeURIComponent(q)}` : ""}`, {
        cache: "no-store",
      });
      if (res.ok) setUsers((await res.json()).users || []);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    Promise.all([loadStats(), loadUsers()]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => loadUsers(query), 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const patchUser = async (id: string, patch: Record<string, string>) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      toast("User updated.");
      loadUsers(query);
    } else {
      const data = await res.json().catch(() => ({}));
      toast(data?.error || "Could not update that user.", "error");
    }
  };

  const maxKind = Math.max(1, ...(stats?.byKind.map((k) => k.count) || [1]));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Users" value={stats?.totals.users ?? "—"} hint={`+${stats?.totals.newUsers ?? 0} this week`} icon="users" />
        <Stat label="AI runs today" value={stats?.totals.runsToday ?? "—"} hint={`${stats?.totals.runsWeek ?? 0} this week`} icon="activity" tone="success" />
        <Stat label="Errors (7d)" value={stats?.totals.errorsWeek ?? "—"} hint="Failed AI calls" icon="alert-triangle" tone="warn" />
        <Stat label="Avg latency" value={`${stats?.totals.avgLatency ?? 0} ms`} hint="Successful runs, 7 days" icon="clock" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-2xl p-4">
          <SectionTitle eyebrow="Usage" title="Runs by feature (7 days)" />
          {stats?.byKind.length ? (
            <ul className="space-y-2">
              {stats.byKind
                .slice()
                .sort((a, b) => b.count - a.count)
                .slice(0, 8)
                .map((k) => (
                  <li key={k.kind}>
                    <div className="mb-0.5 flex justify-between text-[0.72rem]">
                      <span className="truncate text-[rgb(var(--soft))]">{k.kind}</span>
                      <span>{k.count}</span>
                    </div>
                    <Progress value={(k.count / maxKind) * 100} />
                  </li>
                ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-[0.76rem] text-[rgb(var(--soft))]">
              {loading ? "Loading…" : "No AI runs recorded yet."}
            </p>
          )}
        </div>

        <div className="glass rounded-2xl p-4">
          <SectionTitle eyebrow="Revenue" title="Plan distribution" />
          <ul className="space-y-2">
            {(stats?.byPlan || []).map((p) => (
              <li key={p.plan} className="flex items-center gap-2">
                <span className="w-20 text-[0.72rem] font-semibold">{p.plan}</span>
                <Progress
                  value={(p.count / Math.max(1, stats?.totals.users || 1)) * 100}
                  className="flex-1"
                />
                <span className="w-8 text-right text-[0.72rem]">{p.count}</span>
              </li>
            ))}
            {!stats?.byPlan.length ? (
              <p className="py-6 text-center text-[0.76rem] text-[rgb(var(--soft))]">No users yet.</p>
            ) : null}
          </ul>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[rgb(var(--line)/0.1)] pt-3 text-center">
            {[
              { label: "Conversations", value: stats?.totals.conversations ?? 0 },
              { label: "Documents", value: stats?.totals.documents ?? 0 },
              { label: "Open feedback", value: stats?.totals.feedbackOpen ?? 0 },
            ].map((s) => (
              <div key={s.label}>
                <p className="font-display text-base font-bold">{s.value}</p>
                <p className="text-[0.62rem] uppercase tracking-wide text-[rgb(var(--soft))]">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl p-4">
        <SectionTitle
          eyebrow="People"
          title="User management"
          action={
            <div className="relative">
              <Icon name="search" className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[rgb(var(--soft))]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search users"
                className="input-base h-9 w-56 pl-8 text-[0.78rem]"
                aria-label="Search users"
              />
            </div>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[0.76rem]">
            <thead>
              <tr className="text-[0.62rem] uppercase tracking-wide text-[rgb(var(--soft))]">
                <th className="py-1.5 pr-3 font-semibold">User</th>
                <th className="py-1.5 pr-3 font-semibold">Plan</th>
                <th className="py-1.5 pr-3 font-semibold">Role</th>
                <th className="py-1.5 pr-3 font-semibold">Runs</th>
                <th className="py-1.5 pr-3 font-semibold">XP</th>
                <th className="py-1.5 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgb(var(--line)/0.07)]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2 pr-3">
                    <p className="font-medium">{u.name}</p>
                    <p className="text-[0.68rem] text-[rgb(var(--soft))]">{u.email}</p>
                  </td>
                  <td className="py-2 pr-3">
                    <select
                      value={u.plan}
                      onChange={(e) => patchUser(u.id, { plan: e.target.value })}
                      className="rounded-md border border-[rgb(var(--line)/0.16)] bg-transparent px-1.5 py-1 text-[0.7rem]"
                      aria-label={`Plan for ${u.name}`}
                    >
                      {["FREE", "STARTER", "PRO", "ULTIMATE"].map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 pr-3">
                    <select
                      value={u.role}
                      onChange={(e) => patchUser(u.id, { role: e.target.value })}
                      className="rounded-md border border-[rgb(var(--line)/0.16)] bg-transparent px-1.5 py-1 text-[0.7rem]"
                      aria-label={`Role for ${u.name}`}
                    >
                      {["USER", "ADMIN"].map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 pr-3">{u._count.runs}</td>
                  <td className="py-2 pr-3">{u.xp}</td>
                  <td className="py-2 text-[0.7rem] text-[rgb(var(--soft))]">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!users.length ? (
          <p className="py-6 text-center text-[0.76rem] text-[rgb(var(--soft))]">
            {loading ? "Loading users…" : "No users match that search."}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-2xl p-4">
          <SectionTitle eyebrow="Monitoring" title="Recent AI runs" />
          {stats?.recentRuns.length ? (
            <ul className="space-y-1.5">
              {stats.recentRuns.map((r) => (
                <li key={r.id} className="flex items-center gap-2 text-[0.72rem]">
                  <Badge tone={r.status === "ok" ? "success" : "danger"}>{r.status}</Badge>
                  <span className="min-w-0 flex-1 truncate">{r.kind}</span>
                  <span className="text-[rgb(var(--soft))]">{r.latencyMs}ms</span>
                  <span className="w-14 text-right text-[rgb(var(--soft))]">{timeAgo(r.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-[0.76rem] text-[rgb(var(--soft))]">Nothing yet.</p>
          )}
        </div>

        <div className="glass rounded-2xl p-4">
          <SectionTitle eyebrow="Health" title="Recent errors" />
          {stats?.recentErrors.length ? (
            <ul className="space-y-2">
              {stats.recentErrors.map((e) => (
                <li key={e.id} className="rounded-lg bg-rose-500/10 px-2.5 py-1.5">
                  <p className="text-[0.7rem] font-semibold text-rose-300">
                    {e.kind} · {e.user.email}
                  </p>
                  <p className="text-[0.7rem] leading-relaxed text-rose-200/80">{e.error}</p>
                  <p className="text-[0.62rem] text-[rgb(var(--soft))]">{timeAgo(e.createdAt)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-[0.76rem] text-[rgb(var(--soft))]">
              No failed AI calls. 
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
