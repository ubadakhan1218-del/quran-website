import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { awardXp, unlock } from "@/lib/gamification";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const attempts = await db.quizAttempt.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return json({ attempts });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const body = await readJson<{ topic?: string; score?: number; total?: number }>(req);
  const total = Math.max(1, Math.min(50, Number(body.total) || 1));
  const score = Math.max(0, Math.min(total, Number(body.score) || 0));
  const attempt = await db.quizAttempt.create({
    data: { userId: user.id, topic: (body.topic || "Practice").slice(0, 120), score, total },
  });
  await awardXp(user.id, 5 + score * 2);
  if (score / total >= 0.8) await unlock(user.id, "quiz-master");
  return json({ attempt }, 201);
}
