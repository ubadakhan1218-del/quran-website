"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, EmptyState } from "@/components/ui/primitives";
import { useUser } from "@/components/shell/UserProvider";
import { readError } from "@/lib/sse";

type Block = { time: string; task: string; why: string };
type Plan = { headline: string; blocks: Block[]; notes: string[] };

export function PlannerPanel() {
  const { aiReady, refresh } = useUser();
  const [tasks, setTasks] = useState("");
  const [hours, setHours] = useState("8");
  const [energy, setEnergy] = useState("Morning");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const build = async () => {
    if (tasks.trim().length < 4) {
      setError("List what's on your plate first.");
      return;
    }
    setLoading(true);
    setError("");
    setPlan(null);
    try {
      const res = await fetch("/api/ai/json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "planner", values: { tasks, hours, energy } }),
      });
      if (!res.ok) {
        setError(await readError(res));
        return;
      }
      const data = await res.json();
      const value = data?.data;
      if (!value?.blocks?.length) {
        setError("The planner returned nothing usable. Try again.");
        return;
      }
      setPlan(value);
      refresh();
    } catch {
      setError("Could not reach the AI engine.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="glass rounded-2xl p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_7rem_8rem]">
          <label className="block sm:col-span-3">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              What's on your plate?
            </span>
            <textarea
              value={tasks}
              onChange={(e) => setTasks(e.target.value)}
              rows={3}
              placeholder="Finish the pricing page, reply to 4 emails, review the design draft, gym at 6"
              className="input-base resize-y"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Hours
            </span>
            <select value={hours} onChange={(e) => setHours(e.target.value)} className="input-base">
              {["4", "6", "8", "10"].map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Peak energy
            </span>
            <select value={energy} onChange={(e) => setEnergy(e.target.value)} className="input-base">
              {["Morning", "Afternoon", "Evening"].map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <Button onClick={build} loading={loading} icon="calendar-days" disabled={!aiReady}>
              Plan my day
            </Button>
          </div>
        </div>

        {error ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-rose-500/10 px-3 py-2 text-[0.75rem] text-rose-300">
            <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        ) : null}
      </div>

      {plan ? (
        <div className="glass rounded-2xl p-4">
          <div className="mb-3 flex items-center gap-2">
            <Badge tone="accent">Today's plan</Badge>
            <p className="text-[0.82rem] font-semibold">{plan.headline}</p>
          </div>
          <ul className="space-y-1.5">
            {plan.blocks.map((b, i) => (
              <li key={i} className="flex gap-3 rounded-xl bg-[rgb(var(--ink)/0.04)] px-3 py-2">
                <span className="w-20 shrink-0 font-mono text-[0.7rem] text-[rgb(var(--accent))]">
                  {b.time}
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.82rem] font-medium">{b.task}</span>
                  <span className="block text-[0.7rem] text-[rgb(var(--soft))]">{b.why}</span>
                </span>
              </li>
            ))}
          </ul>
          {plan.notes?.length ? (
            <ul className="mt-3 space-y-1">
              {plan.notes.map((n, i) => (
                <li key={i} className="flex gap-1.5 text-[0.74rem] text-[rgb(var(--soft))]">
                  <Icon name="lightbulb" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  {n}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : !loading ? (
        <EmptyState
          icon="calendar-days"
          title="No plan yet"
          body="Describe your day and the planner will time-block it around your peak energy."
        />
      ) : null}
    </div>
  );
}
