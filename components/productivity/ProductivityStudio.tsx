"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { StudioWorkbench } from "@/components/studio/StudioWorkbench";
import { TaskBoard } from "./TaskBoard";
import { HabitTracker } from "./HabitTracker";
import { GoalList } from "./GoalList";
import { PlannerPanel } from "./PlannerPanel";
import { NotesLibrary } from "./NotesLibrary";
import { cn } from "@/lib/utils";
import type { ToolDef } from "@/lib/tools";

const TABS = [
  { id: "tasks", label: "Tasks", icon: "list-checks" },
  { id: "planner", label: "AI planner", icon: "calendar-days" },
  { id: "habits", label: "Habits", icon: "repeat" },
  { id: "goals", label: "Goals", icon: "target" },
  { id: "notes", label: "Notes", icon: "notebook" },
  { id: "tools", label: "AI tools", icon: "sparkles" },
];

export function ProductivityStudio({
  tools,
  initialId,
}: {
  tools: ToolDef[];
  initialId?: string;
}) {
  const [tab, setTab] = useState(initialId ? "tools" : "tasks");

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[0.78rem] font-semibold transition",
              tab === t.id
                ? "bg-[rgb(var(--accent)/0.16)] text-[rgb(var(--accent))]"
                : "text-[rgb(var(--soft))] hover:bg-[rgb(var(--ink)/0.06)] hover:text-[rgb(var(--ink))]",
            )}
          >
            <Icon name={t.icon} className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "tasks" ? <TaskBoard /> : null}
      {tab === "planner" ? <PlannerPanel /> : null}
      {tab === "habits" ? <HabitTracker /> : null}
      {tab === "goals" ? <GoalList /> : null}
      {tab === "notes" ? <NotesLibrary /> : null}
      {tab === "tools" ? <StudioWorkbench tools={tools} initialId={initialId} /> : null}
    </div>
  );
}
