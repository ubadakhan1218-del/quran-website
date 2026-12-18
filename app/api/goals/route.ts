import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { awardXp } from "@/lib/gamification";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const goals = await db.goal.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return json({ goals });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const body = await readJson<{ title?: string; target?: number; deadline?: string }>(req);
  const title = (body.title || "").trim();
  if (!title) return badRequest("A goal needs a title.");
  const goal = await db.goal.create({
    data: {
      userId: user.id,
      title: title.slice(0, 160),
      target: Math.max(1, Math.min(10000, Number(body.target) || 100)),
      deadline: body.deadline ? new Date(body.deadline) : null,
    },
  });
  return json({ goal }, 201);
}

export async function PATCH(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const body = await readJson<{ id?: string; current?: number; title?: string }>(req);
  if (!body.id) return badRequest("Missing id.");
  const existing = await db.goal.findFirst({ where: { id: body.id, userId: user.id } });
  if (!existing) return json({ error: "Goal not found" }, 404);

  const current =
    typeof body.current === "number"
      ? Math.max(0, Math.min(existing.target, Math.round(body.current)))
      : existing.current;

  const goal = await db.goal.update({
    where: { id: existing.id },
    data: {
      current,
      ...(typeof body.title === "string" && body.title.trim()
        ? { title: body.title.trim().slice(0, 160) }
        : {}),
    },
  });
  if (current >= goal.target && existing.current < existing.target) {
    await awardXp(user.id, 15);
  }
  return json({ goal });
}

export async function DELETE(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return badRequest("Missing id.");
  await db.goal.deleteMany({ where: { id, userId: user.id } });
  return json({ ok: true });
}
