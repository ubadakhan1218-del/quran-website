"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, EmptyState } from "@/components/ui/primitives";
import { useUser } from "@/components/shell/UserProvider";

type Habit = {
  id: string;
  name: string;
  icon: string;
  streak: number;
  bestStreak: number;
  days: string[];
};

export function HabitTracker() {
  const { refresh } = useUser();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [today, setToday] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await fetch("/api/habits", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setHabits(data.habits || []);
        setToday(data.today || "");
      }
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!name.trim()) return;
    setBusy(true);
    await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setBusy(false);
    setName("");
    load();
  };

  const check = async (id: string) => {
    await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "check", id }),
    });
    refresh();
    load();
  };

  const remove = async (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    await fetch(`/api/habits?id=${id}`, { method: "DELETE" });
  };

  const lastSeven = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    return d.toISOString().slice(0, 10);
  });

  return (
    <div className="space-y-3">
      <div className="glass flex gap-2 rounded-2xl p-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="New habit — e.g. Read 10 pages"
          className="input-base"
          aria-label="Habit name"
        />
        <Button onClick={add} loading={busy} icon="plus">
          Add
        </Button>
      </div>

      {habits.length ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {habits.map((h) => {
            const checkedToday = h.days.includes(today);
            return (
              <div key={h.id} className="glass group rounded-2xl p-3.5">
                <div className="flex items-start gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--accent))]">
                    <Icon name={h.icon || "sparkles"} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.84rem] font-semibold">{h.name}</p>
                    <p className="flex items-center gap-1.5 text-[0.68rem] text-[rgb(var(--soft))]">
                      <Icon name="flame" className="h-3 w-3 text-orange-400" />
                      {h.streak} day streak · best {h.bestStreak}
                    </p>
                  </div>
                  <button
                    onClick={() => remove(h.id)}
                    className="rounded p-1 text-[rgb(var(--soft))] opacity-0 transition hover:text-rose-400 group-hover:opacity-100"
                    aria-label={`Delete ${h.name}`}
                  >
                    <Icon name="trash-2" className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  {lastSeven.map((day) => {
                    const done = h.days.includes(day);
                    return (
                      <span
                        key={day}
                        title={day}
                        className={`h-6 flex-1 rounded-md ${
                          done ? "accent-fill" : "bg-[rgb(var(--ink)/0.08)]"
                        }`}
                      />
                    );
                  })}
                </div>

                <Button
                  size="sm"
                  variant={checkedToday ? "soft" : "primary"}
                  className="mt-3 w-full"
                  onClick={() => check(h.id)}
                  icon={checkedToday ? "check" : "plus"}
                >
                  {checkedToday ? "Done today" : "Check in"}
                </Button>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon="repeat" title="No habits yet" body="Small daily reps beat big rare wins. Add your first habit." />
      )}
    </div>
  );
}
