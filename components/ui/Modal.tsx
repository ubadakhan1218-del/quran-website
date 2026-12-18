"use client";

import { useEffect } from "react";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        aria-label="Close dialog"
        className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-md"
        onClick={onClose}
      />
      <div
        className={cn(
          "glass-strong page-enter relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-3xl",
          wide ? "max-w-3xl" : "max-w-lg",
        )}
      >
        <div className="flex items-center justify-between border-b border-[rgb(var(--line)/0.12)] px-5 py-4">
          <h2 className="font-display text-sm font-semibold text-[rgb(var(--ink))]">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[rgb(var(--soft))] transition hover:bg-[rgb(var(--ink)/0.08)] hover:text-[rgb(var(--ink))]"
            aria-label="Close"
          >
            <Icon name="x" className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? (
          <div className="flex justify-end gap-2 border-t border-[rgb(var(--line)/0.12)] px-5 py-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Delete",
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm leading-relaxed text-[rgb(var(--soft))]">{body}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="h-9 rounded-lg border border-[rgb(var(--line)/0.18)] px-3 text-xs font-semibold text-[rgb(var(--ink))]"
        >
          Cancel
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="h-9 rounded-lg bg-rose-500/90 px-3 text-xs font-semibold text-white hover:bg-rose-500"
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
