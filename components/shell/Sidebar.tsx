"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_GROUPS, ADMIN_NAV } from "@/lib/nav";
import { Icon } from "@/components/ui/Icon";
import { Progress } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { useUser } from "./UserProvider";
import { levelInfo } from "@/lib/level";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user, usage } = useUser();
  const lvl = levelInfo(user.xp);

  const groups = user.role === "ADMIN"
    ? [...NAV_GROUPS, { label: "Control", items: [ADMIN_NAV] }]
    : NAV_GROUPS;

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col gap-4 border-r border-[rgb(var(--line)/0.1)] bg-[rgb(var(--surface)/0.35)] px-3 py-4 backdrop-blur-2xl">
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition hover:bg-[rgb(var(--ink)/0.05)]"
      >
        <span className="relative flex h-9 w-9 items-center justify-center">
          <span className="absolute inset-0 rounded-xl accent-fill opacity-90 blur-[6px]" />
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl accent-fill text-white shadow-glow">
            <Icon name="sparkles" className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
        </span>
        <span>
          <span className="block font-display text-sm font-bold tracking-tight text-[rgb(var(--ink))]">
            Nexus<span className="accent-text">AI</span>
          </span>
          <span className="block text-[0.62rem] font-medium uppercase tracking-[0.16em] text-[rgb(var(--soft))]">
            Super App
          </span>
        </span>
      </Link>

      <nav className="flex-1 space-y-5 overflow-y-auto no-scrollbar pb-2">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-2 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[rgb(var(--soft)/0.7)]">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[0.82rem] font-medium transition-all duration-200",
                        active
                          ? "bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--ink))]"
                          : "text-[rgb(var(--soft))] hover:bg-[rgb(var(--ink)/0.06)] hover:text-[rgb(var(--ink))]",
                      )}
                    >
                      {active ? (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full accent-fill" />
                      ) : null}
                      <Icon
                        name={item.icon}
                        className={cn(
                          "h-4 w-4 transition-colors",
                          active
                            ? "text-[rgb(var(--accent))]"
                            : "text-[rgb(var(--soft))] group-hover:text-[rgb(var(--ink))]",
                        )}
                      />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="rounded-2xl border border-[rgb(var(--line)/0.12)] bg-[rgb(var(--surface)/0.5)] p-3">
        <div className="mb-2 flex items-center justify-between text-[0.68rem] font-semibold">
          <span className="text-[rgb(var(--soft))]">Level {lvl.level}</span>
          <span className="text-[rgb(var(--accent))]">{lvl.pct}%</span>
        </div>
        <Progress value={lvl.pct} />
        <div className="mt-3 flex items-center justify-between text-[0.66rem] text-[rgb(var(--soft))]">
          <span className="inline-flex items-center gap-1">
            <Icon name="zap" className="h-3 w-3 text-amber-400" />
            {usage.used}/{usage.limit === 100000 ? "∞" : usage.limit} runs
          </span>
          <Link
            href="/pricing"
            onClick={onNavigate}
            className="font-semibold text-[rgb(var(--accent))] hover:underline"
          >
            {usage.planName}
          </Link>
        </div>
      </div>
    </aside>
  );
}
