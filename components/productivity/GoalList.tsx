"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, EmptyState, Progress } from "@/components/ui/primitives";
import { useUser } from "@/components/shell/UserProvider";

type Goal = {
  id: string;
  title: string;
  target: number;
  current: number;
  deadline: string | null;
};

export function GoalList() {
  const { refresh } = useUser();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("100");
  const [deadline, setDeadline] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await fetch("/api/goals", { cache: "no-store" });
      if (res.ok) setGoals((await res.json()).goals || []);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!title.trim()) return;
    setBusy(true);
    await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        target: Number(target) || 100,
        deadline: deadline ? new Date(deadline).toISOString() : undefined,
      }),
    });
    setBusy(false);
    setTitle("");
    setDeadline("");
    load();
  };

  const bump = async (goal: Goal, delta: number) => {
    const next = Math.max(0, Math.min(goal.target, goal.current + delta));
    setGoals((prev) => prev.map((g) => (g.id === goal.id ? { ...g, current: next } : g)));
    await fetch("/api/goals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: goal.id, current: next }),
    });
    refresh();
  };

  const remove = async (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    await fetch(`/api/goals?id=${id}`, { method: "DELETE" });
  };

  return (
    <div className="space-y-3">
      <div className="glass grid gap-2 rounded-2xl p-3 sm:grid-cols-[1fr_7rem_10rem_auto]">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Goal — e.g. Reach 100 paying users"
          className="input-base"
          aria-label="Goal title"
        />
        <input
          type="number"
          min={1}
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="input-base"
          aria-label="Target"
        />
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="input-base"
          aria-label="Deadline"
        />
        <Button onClick={add} loading={busy} icon="plus">
          Add
        </Button>
      </div>

      {goals.length ? (
        <div className="space-y-2">
          {goals.map((g) => {
            const pct = Math.round((g.current / Math.max(1, g.target)) * 100);
            return (
              <div key={g.id} className="glass group rounded-2xl p-3.5">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.85rem] font-semibold">{g.title}</p>
                    <p className="text-[0.68rem] text-[rgb(var(--soft))]">
                      {g.current} / {g.target}
                      {g.deadline ? ` · by ${new Date(g.deadline).toLocaleDateString()}` : ""}
                    </p>
                  </div>
                  {pct >= 100 ? <Badge tone="success">complete</Badge> : <Badge>{pct}%</Badge>}
                  <button
                    onClick={() => remove(g.id)}
                    className="rounded p-1 text-[rgb(var(--soft))] opacity-0 transition hover:text-rose-400 group-hover:opacity-100"
                    aria-label={`Delete ${g.title}`}
                  >
                    <Icon name="trash-2" className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <Progress value={pct} className="flex-1" />
                  <button
                    onClick={() => bump(g, -1)}
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-[rgb(var(--line)/0.2)] text-[rgb(var(--soft))] hover:text-[rgb(var(--ink))]"
                    aria-label="Decrease"
                  >
                    −
                  </button>
                  <button
                    onClick={() => bump(g, 1)}
                    className="flex h-6 w-6 items-center justify-center rounded-md accent-fill text-white"
                    aria-label="Increase"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon="target" title="No goals yet" body="Pick one number you want to move this month." />
      )}
    </div>
  );
}
