import { db } from "./db";
import { getPlan } from "./plans";
import { AiError } from "./ai";
import { awardXp, touchStreak } from "./gamification";

export function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function usageSummary(user: { id: string; plan: string }) {
  const plan = getPlan(user.plan);
  const used = await db.aiRun.count({
    where: {
      userId: user.id,
      createdAt: { gte: startOfToday() },
      status: { not: "error" },
    },
  });
  return {
    used,
    limit: plan.dailyRuns,
    remaining: Math.max(0, plan.dailyRuns - used),
    pct: Math.min(100, Math.round((used / plan.dailyRuns) * 100)),
    plan: plan.key,
    planName: plan.name,
  };
}

export async function enforceQuota(user: { id: string; plan: string }) {
  const summary = await usageSummary(user);
  if (summary.used >= summary.limit) {
    throw new AiError(
      "QUOTA_EXCEEDED",
      `You've used all ${summary.limit} AI runs on the ${summary.planName} plan today. Upgrade for more headroom, or come back tomorrow.`,
      429,
    );
  }
  return summary;
}

export async function recordRun(opts: {
  userId: string;
  kind: string;
  model: string;
  tokens?: number;
  latencyMs?: number;
  status?: "ok" | "error";
  error?: string;
  xp?: number;
}) {
  try {
    await db.aiRun.create({
      data: {
        userId: opts.userId,
        kind: opts.kind,
        model: opts.model,
        tokens: opts.tokens ?? 0,
        latencyMs: opts.latencyMs ?? 0,
        status: opts.status ?? "ok",
        error: opts.error?.slice(0, 500),
      },
    });
    if ((opts.status ?? "ok") === "ok") {
      await awardXp(opts.userId, opts.xp ?? 4);
      await touchStreak(opts.userId);
    }
  } catch (err) {
    console.error("recordRun failed", err);
  }
}
