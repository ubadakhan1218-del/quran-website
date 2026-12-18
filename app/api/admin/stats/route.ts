import { json } from "@/lib/auth";
import { db } from "@/lib/db";
import { startOfToday } from "@/lib/usage";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return json({ error: "Forbidden" }, 403);

  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const [
    users,
    newUsers,
    runsToday,
    runsWeek,
    errorsWeek,
    byKind,
    byPlan,
    feedbackOpen,
    documents,
    conversations,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { createdAt: { gte: weekAgo } } }),
    db.aiRun.count({ where: { createdAt: { gte: startOfToday() } } }),
    db.aiRun.count({ where: { createdAt: { gte: weekAgo } } }),
    db.aiRun.count({ where: { status: "error", createdAt: { gte: weekAgo } } }),
    db.aiRun.groupBy({
      by: ["kind"],
      where: { createdAt: { gte: weekAgo } },
      _count: { _all: true },
    }),
    db.user.groupBy({ by: ["plan"], _count: { _all: true } }),
    db.feedback.count({ where: { status: "open" } }),
    db.document.count(),
    db.conversation.count(),
  ]);

  const recentRuns = await db.aiRun.findMany({
    orderBy: { createdAt: "desc" },
    take: 12,
    include: { user: { select: { name: true, email: true } } },
  });

  const recentErrors = await db.aiRun.findMany({
    where: { status: "error" },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: { user: { select: { email: true } } },
  });

  const recentUsers = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 8,
    select: { id: true, name: true, email: true, plan: true, createdAt: true, xp: true },
  });

  const avgLatency = await db.aiRun.aggregate({
    where: { createdAt: { gte: weekAgo }, status: "ok" },
    _avg: { latencyMs: true },
  });

  return json({
    totals: {
      users,
      newUsers,
      runsToday,
      runsWeek,
      errorsWeek,
      feedbackOpen,
      documents,
      conversations,
      avgLatency: Math.round(avgLatency._avg.latencyMs || 0),
    },
    byKind: byKind.map((k) => ({ kind: k.kind, count: k._count._all })),
    byPlan: byPlan.map((p) => ({ plan: p.plan, count: p._count._all })),
    recentRuns,
    recentErrors,
    recentUsers,
  });
}
