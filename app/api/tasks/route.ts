import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { awardXp, unlock } from "@/lib/gamification";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const tasks = await db.task.findMany({
    where: { userId: user.id },
    orderBy: [{ done: "asc" }, { dueAt: "asc" }, { createdAt: "desc" }],
  });
  return json({ tasks });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const body = await readJson<{
    title?: string;
    notes?: string;
    project?: string;
    priority?: string;
    dueAt?: string;
  }>(req);
  const title = (body.title || "").trim();
  if (!title) return badRequest("A task needs a title.");
  const task = await db.task.create({
    data: {
      userId: user.id,
      title: title.slice(0, 200),
      notes: (body.notes || "").slice(0, 2000),
      project: (body.project || "Inbox").slice(0, 40),
      priority: ["low", "medium", "high"].includes(body.priority || "") ? body.priority! : "medium",
      dueAt: body.dueAt ? new Date(body.dueAt) : null,
    },
  });
  return json({ task }, 201);
}

export async function PATCH(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const body = await readJson<{
    id?: string;
    title?: string;
    notes?: string;
    done?: boolean;
    priority?: string;
    project?: string;
    dueAt?: string | null;
  }>(req);
  if (!body.id) return badRequest("Missing task id.");

  const existing = await db.task.findFirst({ where: { id: body.id, userId: user.id } });
  if (!existing) return json({ error: "Task not found" }, 404);

  const data: Record<string, unknown> = {};
  if (typeof body.title === "string" && body.title.trim()) data.title = body.title.trim().slice(0, 200);
  if (typeof body.notes === "string") data.notes = body.notes.slice(0, 2000);
  if (typeof body.project === "string") data.project = body.project.slice(0, 40);
  if (typeof body.done === "boolean") data.done = body.done;
  if (typeof body.priority === "string" && ["low", "medium", "high"].includes(body.priority))
    data.priority = body.priority;
  if (body.dueAt === null) data.dueAt = null;
  else if (typeof body.dueAt === "string" && body.dueAt) data.dueAt = new Date(body.dueAt);

  const task = await db.task.update({ where: { id: body.id }, data });

  if (body.done === true && !existing.done) {
    await awardXp(user.id, 3);
    const doneCount = await db.task.count({ where: { userId: user.id, done: true } });
    if (doneCount >= 10) await unlock(user.id, "organizer");
  }

  return json({ task });
}

export async function DELETE(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return badRequest("Missing id.");
  await db.task.deleteMany({ where: { id, userId: user.id } });
  return json({ ok: true });
}
