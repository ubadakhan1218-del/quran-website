"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "soft" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: string;
};

const VARIANTS: Record<string, string> = {
  primary:
    "accent-fill text-white shadow-[0_18px_40px_-18px_rgb(var(--accent)/0.85)] hover:brightness-110 border border-transparent",
  soft: "bg-[rgb(var(--ink)/0.07)] text-[rgb(var(--ink))] border border-[rgb(var(--line)/0.12)] hover:bg-[rgb(var(--ink)/0.12)]",
  ghost:
    "bg-transparent text-[rgb(var(--soft))] border border-transparent hover:text-[rgb(var(--ink))] hover:bg-[rgb(var(--ink)/0.07)]",
  outline:
    "bg-transparent text-[rgb(var(--ink))] border border-[rgb(var(--line)/0.2)] hover:border-[rgb(var(--accent)/0.6)] hover:text-[rgb(var(--ink))]",
  danger:
    "bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25",
};

const SIZES: Record<string, string> = {
  sm: "h-8 px-3 text-[0.78rem] gap-1.5 rounded-lg",
  md: "h-10 px-4 text-[0.85rem] gap-2 rounded-xl",
  lg: "h-12 px-6 text-[0.95rem] gap-2.5 rounded-2xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", loading, icon, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex select-none items-center justify-center font-semibold transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <Icon name="loader-2" className="h-4 w-4 animate-spin" />
      ) : icon ? (
        <Icon name={icon} className="h-4 w-4" />
      ) : null}
      {children}
    </button>
  );
});

export function Card({
  className,
  children,
  hover,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div
      className={cn("glass rounded-2xl", hover && "card-hover", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "accent" | "success" | "warn" | "danger";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "bg-[rgb(var(--ink)/0.07)] text-[rgb(var(--soft))] border-[rgb(var(--line)/0.14)]",
    accent: "bg-[rgb(var(--accent)/0.16)] text-[rgb(var(--accent))] border-[rgb(var(--accent)/0.3)]",
    success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    warn: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    danger: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.68rem] font-semibold uppercase tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Progress({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-[rgb(var(--ink)/0.1)]", className)}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn("h-full rounded-full accent-fill transition-all duration-500", barClassName)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Icon name="loader-2" className={cn("h-4 w-4 animate-spin", className)} />;
}

export function EmptyState({
  icon = "sparkles",
  title,
  body,
  action,
}: {
  icon?: string;
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[rgb(var(--line)/0.16)] px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--accent))]">
        <Icon name={icon} className="h-5 w-5" />
      </div>
      <p className="font-display text-sm font-semibold text-[rgb(var(--ink))]">{title}</p>
      {body ? <p className="max-w-sm text-xs leading-relaxed text-[rgb(var(--soft))]">{body}</p> : null}
      {action}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  icon,
  tone = "accent",
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: string;
  tone?: "accent" | "success" | "warn";
}) {
  const tones: Record<string, string> = {
    accent: "text-[rgb(var(--accent))] bg-[rgb(var(--accent)/0.14)]",
    success: "text-emerald-400 bg-emerald-500/12",
    warn: "text-amber-400 bg-amber-500/12",
  };
  return (
    <Card className="flex items-center gap-3 p-4">
      {icon ? (
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", tones[tone])}>
          <Icon name={icon} className="h-5 w-5" />
        </div>
      ) : null}
      <div className="min-w-0">
        <p className="text-[0.7rem] font-medium uppercase tracking-wider text-[rgb(var(--soft))]">
          {label}
        </p>
        <p className="font-display text-xl font-semibold leading-tight text-[rgb(var(--ink))]">
          {value}
        </p>
        {hint ? <p className="truncate text-[0.7rem] text-[rgb(var(--soft))]">{hint}</p> : null}
      </div>
    </Card>
  );
}

export function Avatar({
  name,
  src,
  size = 36,
}: {
  name: string;
  src?: string | null;
  size?: number;
}) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="accent-fill flex items-center justify-center rounded-full font-display text-xs font-bold text-white"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {letters || "N"}
    </div>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  body,
  action,
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow ? (
          <p className="mb-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--accent))]">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="font-display text-lg font-semibold tracking-tight text-[rgb(var(--ink))]">
          {title}
        </h2>
        {body ? <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[rgb(var(--soft))]">{body}</p> : null}
      </div>
      {action}
    </div>
  );
}
