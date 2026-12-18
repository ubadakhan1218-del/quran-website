"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, Progress } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/Toast";
import { useUser } from "@/components/shell/UserProvider";
import { PLANS, PLAN_ORDER } from "@/lib/plans";
import { cn } from "@/lib/utils";

export function PricingPlans() {
  const { user, usage, refresh } = useUser();
  const { toast } = useToast();
  const params = useSearchParams();
  const status = params.get("status");
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const choose = async (plan: string) => {
    setBusy(plan);
    setNotice("");
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data?.error || "Checkout is unavailable right now.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      toast(plan === "FREE" ? "You're on the Free plan." : "Plan updated.");
      refresh();
    } catch {
      setNotice("Could not reach billing.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-5">
      {status === "success" ? (
        <div className="glass rounded-2xl border-emerald-500/40 p-4 text-[0.82rem] text-emerald-300">
          Payment received — your plan activates as soon as Stripe confirms the subscription.
        </div>
      ) : null}

      <div className="glass rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[0.7rem] uppercase tracking-wide text-[rgb(var(--soft))]">Current plan</p>
            <p className="font-display text-lg font-bold">{usage.planName}</p>
          </div>
          <div className="w-full max-w-xs">
            <div className="mb-1 flex justify-between text-[0.68rem] text-[rgb(var(--soft))]">
              <span>Today's runs</span>
              <span>
                {usage.used}/{usage.limit === 100000 ? "∞" : usage.limit}
              </span>
            </div>
            <Progress value={usage.pct} />
          </div>
          <Badge tone="accent">{user.plan}</Badge>
        </div>
        {notice ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-amber-500/10 px-3 py-2 text-[0.75rem] leading-relaxed text-amber-300">
            <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {notice}
          </p>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PLAN_ORDER.map((key) => {
          const plan = PLANS[key];
          const current = user.plan === key;
          return (
            <div
              key={key}
              className={cn(
                "glass relative flex flex-col rounded-2xl p-5",
                plan.highlight && "border-[rgb(var(--accent)/0.5)]",
              )}
            >
              {plan.highlight ? (
                <span className="absolute -top-2.5 left-5 rounded-full accent-fill px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-white">
                  Most popular
                </span>
              ) : null}
              <div className="flex items-center justify-between">
                <p className="font-display text-sm font-semibold">{plan.name}</p>
                {current ? <Badge tone="success">current</Badge> : null}
              </div>
              <p className="mt-2 font-display text-3xl font-bold tracking-tight">
                ${plan.price}
                <span className="text-[0.7rem] font-medium text-[rgb(var(--soft))]">/mo</span>
              </p>
              <p className="mt-1 text-[0.72rem] text-[rgb(var(--soft))]">{plan.tagline}</p>
              <ul className="mt-4 flex-1 space-y-1.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-1.5 text-[0.75rem] leading-snug text-[rgb(var(--soft))]">
                    <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                className="mt-5 w-full"
                variant={current ? "soft" : plan.highlight ? "primary" : "outline"}
                disabled={current}
                loading={busy === key}
                onClick={() => choose(key)}
              >
                {current ? "Your plan" : key === "FREE" ? "Switch to Free" : `Choose ${plan.name}`}
              </Button>
            </div>
          );
        })}
      </div>

      <div className="glass rounded-2xl p-4">
        <p className="font-display text-sm font-semibold">How billing works here</p>
        <ul className="mt-2 space-y-1.5 text-[0.76rem] leading-relaxed text-[rgb(var(--soft))]">
          <li className="flex gap-1.5">
            <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
            Every plan is enforced by real usage limits on the server, not just labels.
          </li>
          <li className="flex gap-1.5">
            <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
            Checkout uses Stripe subscriptions; the webhook flips your plan the moment payment clears.
          </li>
          <li className="flex gap-1.5">
            <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
            Until Stripe keys are added in Secrets, paid upgrades show a clear “not connected” message
            instead of pretending to charge you.
          </li>
        </ul>
      </div>
    </div>
  );
}
