"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_NAV } from "@/lib/nav";
import { TOOLS } from "@/lib/tools";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

type Item = { label: string; hint: string; href: string; icon: string; group: string };

const CATEGORY_ROUTE: Record<string, string> = {
  writing: "/writing",
  study: "/study",
  code: "/code",
  research: "/research",
  documents: "/documents",
  creative: "/creative",
  productivity: "/productivity",
};

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<Item[]>(() => {
    const nav = ALL_NAV.map((n) => ({
      label: n.label,
      hint: "Page",
      href: n.href,
      icon: n.icon,
      group: "Navigate",
    }));
    const tools = TOOLS.map((t) => ({
      label: t.name,
      hint: t.blurb,
      href: `${CATEGORY_ROUTE[t.category] || "/dashboard"}?tool=${t.id}`,
      icon: t.icon,
      group: "AI tools",
    }));
    return [...nav, ...tools];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 9);
    return items
      .filter((i) => `${i.label} ${i.hint} ${i.group}`.toLowerCase().includes(q))
      .slice(0, 9);
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  if (!open) return null;

  const go = (item?: Item) => {
    if (!item) return;
    onClose();
    router.push(item.href);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-start justify-center p-4 pt-[12vh]">
      <button
        aria-label="Close search"
        className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="glass-strong page-enter relative z-10 w-full max-w-xl overflow-hidden rounded-2xl">
        <div className="flex items-center gap-2 border-b border-[rgb(var(--line)/0.12)] px-4">
          <Icon name="search" className="h-4 w-4 text-[rgb(var(--soft))]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, filtered.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                go(filtered[active]);
              } else if (e.key === "Escape") {
                onClose();
              }
            }}
            placeholder="Jump to a page or an AI tool…"
            className="h-12 flex-1 bg-transparent text-sm text-[rgb(var(--ink))] outline-none placeholder:text-[rgb(var(--soft)/0.7)]"
            aria-label="Search"
          />
          <kbd className="rounded border border-[rgb(var(--line)/0.16)] px-1.5 py-0.5 text-[0.6rem] text-[rgb(var(--soft))]">
            ESC
          </kbd>
        </div>
        <ul className="max-h-[52vh] overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-xs text-[rgb(var(--soft))]">
              Nothing matches “{query}”.
            </li>
          ) : (
            filtered.map((item, i) => (
              <li key={`${item.href}-${item.label}`}>
                <button
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(item)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition",
                    i === active ? "bg-[rgb(var(--accent)/0.14)]" : "hover:bg-[rgb(var(--ink)/0.06)]",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      i === active
                        ? "bg-[rgb(var(--accent)/0.2)] text-[rgb(var(--accent))]"
                        : "bg-[rgb(var(--ink)/0.06)] text-[rgb(var(--soft))]",
                    )}
                  >
                    <Icon name={item.icon} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.82rem] font-semibold text-[rgb(var(--ink))]">
                      {item.label}
                    </span>
                    <span className="block truncate text-[0.68rem] text-[rgb(var(--soft))]">
                      {item.hint}
                    </span>
                  </span>
                  <span className="text-[0.6rem] uppercase tracking-wider text-[rgb(var(--soft)/0.7)]">
                    {item.group}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
