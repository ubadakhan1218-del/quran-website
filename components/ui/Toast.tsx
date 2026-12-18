"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

type Toast = { id: number; message: string; tone: "ok" | "error" | "info" };

const ToastContext = createContext<{
  toast: (message: string, tone?: Toast["tone"]) => void;
}>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);

  const toast = useCallback((message: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-[120] flex w-[min(92vw,26rem)] -translate-x-1/2 flex-col gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cn(
              "glass-strong pointer-events-auto flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs leading-relaxed shadow-xl",
              t.tone === "error" && "border-rose-500/40",
              t.tone === "ok" && "border-emerald-500/30",
            )}
          >
            <Icon
              name={t.tone === "error" ? "alert-triangle" : t.tone === "ok" ? "check-circle-2" : "sparkles"}
              className={cn(
                "mt-0.5 h-4 w-4 shrink-0",
                t.tone === "error" ? "text-rose-400" : t.tone === "ok" ? "text-emerald-400" : "text-[rgb(var(--accent))]",
              )}
            />
            <span className="text-[rgb(var(--ink))]">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
