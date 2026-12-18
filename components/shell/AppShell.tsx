"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CommandPalette } from "./CommandPalette";
import { ToastProvider } from "@/components/ui/Toast";
import { Icon } from "@/components/ui/Icon";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <ToastProvider>
      <div className="flex h-[100dvh] overflow-hidden">
        <div className="hidden lg:block">
          <Sidebar />
        </div>

        {drawer ? (
          <div className="fixed inset-0 z-[80] flex lg:hidden">
            <button
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setDrawer(false)}
              aria-label="Close navigation"
            />
            <div className="page-enter relative z-10 h-full bg-[rgb(var(--page))]">
              <Sidebar onNavigate={() => setDrawer(false)} />
            </div>
            <button
              onClick={() => setDrawer(false)}
              className="relative z-10 m-3 h-9 w-9 rounded-full bg-[rgb(var(--surface)/0.9)] text-[rgb(var(--ink))]"
              aria-label="Close"
            >
              <Icon name="x" className="mx-auto h-4 w-4" />
            </button>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onOpenPalette={() => setPalette(true)} onOpenSidebar={() => setDrawer(true)} />
          <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </ToastProvider>
  );
}
