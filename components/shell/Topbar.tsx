"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { useUser } from "./UserProvider";
import { levelInfo } from "@/lib/level";

const ACCENTS = ["violet", "cyan", "emerald", "amber", "rose"];

export function Topbar({
  onOpenPalette,
  onOpenSidebar,
}: {
  onOpenPalette: () => void;
  onOpenSidebar: () => void;
}) {
  const { user, setUser } = useUser();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accentOpen, setAccentOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
        setAccentOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const persist = async (patch: Record<string, string>) => {
    setUser(patch as never);
    try {
      await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
    } catch {
      /* ignore */
    }
  };

  const toggleTheme = () => {
    const next = user.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("nexus-theme", next);
    persist({ theme: next });
  };

  const pickAccent = (accent: string) => {
    document.documentElement.dataset.accent = accent;
    localStorage.setItem("nexus-accent", accent);
    persist({ accent });
    setAccentOpen(false);
  };

  const signOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const lvl = levelInfo(user.xp);

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-[rgb(var(--line)/0.1)] bg-[rgb(var(--page)/0.65)] px-3 backdrop-blur-2xl sm:px-5">
      <button
        onClick={onOpenSidebar}
        className="rounded-lg p-2 text-[rgb(var(--soft))] hover:bg-[rgb(var(--ink)/0.07)] hover:text-[rgb(var(--ink))] lg:hidden"
        aria-label="Open navigation"
      >
        <Icon name="menu" className="h-5 w-5" />
      </button>

      <button
        onClick={onOpenPalette}
        className="group flex h-9 flex-1 max-w-md items-center gap-2 rounded-xl border border-[rgb(var(--line)/0.12)] bg-[rgb(var(--surface)/0.4)] px-3 text-left text-[0.8rem] text-[rgb(var(--soft))] transition hover:border-[rgb(var(--accent)/0.4)]"
      >
        <Icon name="search" className="h-4 w-4" />
        <span className="flex-1 truncate">Search tools, pages, chats…</span>
        <kbd className="hidden rounded border border-[rgb(var(--line)/0.16)] px-1.5 py-0.5 text-[0.62rem] font-semibold sm:block">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5" ref={wrapRef}>
        <Link
          href="/achievements"
          className="hidden items-center gap-1.5 rounded-lg px-2 py-1.5 text-[0.72rem] font-semibold text-[rgb(var(--soft))] transition hover:bg-[rgb(var(--ink)/0.07)] hover:text-[rgb(var(--ink))] sm:flex"
          title={`Level ${lvl.level} · ${user.xp} XP`}
        >
          <Icon name="zap" className="h-3.5 w-3.5 text-amber-400" />
          Lv {lvl.level}
        </Link>
        <Link
          href="/achievements"
          className="hidden items-center gap-1.5 rounded-lg px-2 py-1.5 text-[0.72rem] font-semibold text-[rgb(var(--soft))] transition hover:bg-[rgb(var(--ink)/0.07)] hover:text-[rgb(var(--ink))] sm:flex"
          title={`${user.streak} day streak`}
        >
          <Icon name="flame" className="h-3.5 w-3.5 text-orange-400" />
          {user.streak}
        </Link>

        <div className="relative">
          <button
            onClick={() => {
              setAccentOpen((v) => !v);
              setMenuOpen(false);
            }}
            className="rounded-lg p-2 text-[rgb(var(--soft))] transition hover:bg-[rgb(var(--ink)/0.07)] hover:text-[rgb(var(--ink))]"
            aria-label="Choose accent colour"
            aria-expanded={accentOpen}
          >
            <Icon name="palette" className="h-4 w-4" />
          </button>
          {accentOpen ? (
            <div className="glass-strong absolute right-0 top-11 z-50 w-44 rounded-xl p-2">
              <p className="px-1 pb-1.5 text-[0.62rem] font-semibold uppercase tracking-wider text-[rgb(var(--soft))]">
                Accent
              </p>
              {ACCENTS.map((a) => (
                <button
                  key={a}
                  onClick={() => pickAccent(a)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[0.78rem] capitalize transition hover:bg-[rgb(var(--ink)/0.07)]",
                    user.accent === a ? "text-[rgb(var(--ink))]" : "text-[rgb(var(--soft))]",
                  )}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full"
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
                  {a}
                  {user.accent === a ? <Icon name="check" className="ml-auto h-3.5 w-3.5" /> : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-[rgb(var(--soft))] transition hover:bg-[rgb(var(--ink)/0.07)] hover:text-[rgb(var(--ink))]"
          aria-label={user.theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        >
          <Icon name={user.theme === "dark" ? "sun" : "moon"} className="h-4 w-4" />
        </button>

        <div className="relative">
          <button
            onClick={() => {
              setMenuOpen((v) => !v);
              setAccentOpen(false);
            }}
            className="ml-0.5 flex items-center gap-2 rounded-full border border-[rgb(var(--line)/0.14)] p-0.5 pr-2 transition hover:border-[rgb(var(--accent)/0.5)]"
            aria-label="Account menu"
            aria-expanded={menuOpen}
          >
            <Avatar name={user.name} src={user.avatarUrl} size={26} />
            <span className="hidden max-w-[7rem] truncate text-[0.75rem] font-semibold sm:block">
              {user.name.split(" ")[0]}
            </span>
            <Icon name="chevron-down" className="h-3 w-3 text-[rgb(var(--soft))]" />
          </button>
          {menuOpen ? (
            <div className="glass-strong absolute right-0 top-11 z-50 w-56 rounded-xl p-1.5">
              <div className="border-b border-[rgb(var(--line)/0.1)] px-2.5 pb-2 pt-1">
                <p className="truncate text-[0.8rem] font-semibold">{user.name}</p>
                <p className="truncate text-[0.68rem] text-[rgb(var(--soft))]">{user.email}</p>
                <p className="mt-1.5 text-[0.62rem] font-semibold uppercase tracking-wide text-[rgb(var(--accent))]">
                  {user.plan} plan · {user.xp} XP
                </p>
              </div>
              {[
                { href: "/settings", label: "Settings", icon: "settings" },
                { href: "/assistant", label: "My assistant", icon: "bot" },
                { href: "/pricing", label: "Plans & billing", icon: "credit-card" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[0.8rem] text-[rgb(var(--soft))] transition hover:bg-[rgb(var(--ink)/0.07)] hover:text-[rgb(var(--ink))]"
                >
                  <Icon name={item.icon} className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
              <button
                onClick={signOut}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[0.8rem] text-rose-400 transition hover:bg-rose-500/10"
              >
                <Icon name="log-out" className="h-4 w-4" />
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
