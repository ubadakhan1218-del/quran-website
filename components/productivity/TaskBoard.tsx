"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/Toast";
import { useUser } from "@/components/shell/UserProvider";
import { cn } from "@/lib/utils";

type Task = {
  id: string;
  title: string;
  notes: string;
  project: string;
  priority: string;
  dueAt: string | null;
  done: boolean;
};

export function TaskBoard() {
  const { refresh } = useUser();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [project, setProject] = useState("Inbox");
  const [priority, setPriority] = useState("medium");
  const [dueAt, setDueAt] = useState("");
  const [filter, setFilter] = useState("All");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await fetch("/api/tasks", { cache: "no-store" });
      if (res.ok) setTasks((await res.json()).tasks || []);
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
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        project,
        priority,
        dueAt: dueAt ? new Date(dueAt).toISOString() : undefined,
      }),
    });
    setBusy(false);
    if (res.ok) {
      setTitle("");
      setDueAt("");
      load();
    } else {
      toast("Could not add that task.", "error");
    }
  };

  const toggle = async (task: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)));
    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: task.id, done: !task.done }),
    });
    refresh();
    load();
  };

  const remove = async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/tasks?id=${id}`, { method: "DELETE" });
  };

  const projects = useMemo(
    () => ["All", ...Array.from(new Set(tasks.map((t) => t.project)))],
    [tasks],
  );

  const visible = tasks.filter((t) => filter === "All" || t.project === filter);
  const open = visible.filter((t) => !t.done);
  const done = visible.filter((t) => t.done);

  return (
    <div className="space-y-3">
      <div className="glass rounded-2xl p-3">
        <div className="grid gap-2 sm:grid-cols-[1fr_8rem_7rem_9rem_auto]">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
            placeholder="Add a task…"
            className="input-base"
            aria-label="Task title"
          />
          <select value={project} onChange={(e) => setProject(e.target.value)} className="input-base" aria-label="Project">
            {["Inbox", "Work", "Launch", "Growth", "Personal", "Study"].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input-base" aria-label="Priority">
            {["low", "medium", "high"].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
            className="input-base"
            aria-label="Due date"
          />
          <Button onClick={add} loading={busy} icon="plus">
            Add
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {projects.map((p) => (
          <button
            key={p}
            onClick={() => setFilter(p)}
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold transition",
              filter === p
                ? "border-[rgb(var(--accent)/0.5)] bg-[rgb(var(--accent)/0.16)] text-[rgb(var(--accent))]"
                : "border-[rgb(var(--line)/0.14)] text-[rgb(var(--soft))] hover:text-[rgb(var(--ink))]",
            )}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="glass rounded-2xl p-3">
        {open.length ? (
          <ul className="divide-y divide-[rgb(var(--line)/0.07)]">
            {open.map((t) => (
              <li key={t.id} className="group flex items-center gap-2.5 py-2">
                <button
                  onClick={() => toggle(t)}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[rgb(var(--line)/0.3)] transition hover:border-[rgb(var(--accent))]"
                  aria-label={`Complete ${t.title}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.84rem]">{t.title}</p>
                  <p className="flex items-center gap-2 text-[0.66rem] text-[rgb(var(--soft))]">
                    <span>{t.project}</span>
                    {t.dueAt ? (
                      <span className="inline-flex items-center gap-1">
                        <Icon name="calendar" className="h-3 w-3" />
                        {new Date(t.dueAt).toLocaleDateString()}
                      </span>
                    ) : null}
                  </p>
                </div>
                <span
                  className={cn(
                    "h-2 w-2 shrink-0 rounded-full",
                    t.priority === "high"
                      ? "bg-rose-400"
                      : t.priority === "low"
                        ? "bg-emerald-400"
                        : "bg-amber-400",
                  )}
                  title={`${t.priority} priority`}
                />
                <button
                  onClick={() => remove(t.id)}
                  className="rounded p-1 text-[rgb(var(--soft))] opacity-0 transition hover:text-rose-400 group-hover:opacity-100"
                  aria-label={`Delete ${t.title}`}
                >
                  <Icon name="trash-2" className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="check-circle-2" title="All clear" body="Add a task above to start the day." />
        )}

        {done.length ? (
          <details className="mt-3 border-t border-[rgb(var(--line)/0.08)] pt-2">
            <summary className="cursor-pointer text-[0.72rem] font-semibold text-[rgb(var(--soft))]">
              Completed ({done.length})
            </summary>
            <ul className="mt-1.5 space-y-1">
              {done.map((t) => (
                <li key={t.id} className="group flex items-center gap-2.5 py-1">
                  <button
                    onClick={() => toggle(t)}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md accent-fill text-white"
                    aria-label={`Reopen ${t.title}`}
                  >
                    <Icon name="check" className="h-3 w-3" />
                  </button>
                  <span className="min-w-0 flex-1 truncate text-[0.8rem] text-[rgb(var(--soft))] line-through">
                    {t.title}
                  </span>
                  <button
                    onClick={() => remove(t.id)}
                    className="rounded p-1 text-[rgb(var(--soft))] opacity-0 transition hover:text-rose-400 group-hover:opacity-100"
                    aria-label={`Delete ${t.title}`}
                  >
                    <Icon name="trash-2" className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
    </div>
  );
}
