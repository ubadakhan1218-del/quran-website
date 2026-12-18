import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const q = (new URL(req.url).searchParams.get("q") || "").trim();
  const notes = await db.note.findMany({
    where: {
      userId: user.id,
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { content: { contains: q, mode: "insensitive" } },
              { tags: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
  return json({ notes });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const body = await readJson<{ title?: string; content?: string; tags?: string }>(req);
  const title = (body.title || "").trim();
  const content = (body.content || "").trim();
  if (!title && !content) return badRequest("Notes need a title or some content.");
  const note = await db.note.create({
    data: {
      userId: user.id,
      title: (title || "Untitled note").slice(0, 160),
      content: content.slice(0, 60000),
      tags: (body.tags || "").slice(0, 200),
    },
  });
  return json({ note }, 201);
}

export async function PATCH(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const body = await readJson<{ id?: string; title?: string; content?: string; tags?: string }>(req);
  if (!body.id) return badRequest("Missing id.");
  const existing = await db.note.findFirst({ where: { id: body.id, userId: user.id } });
  if (!existing) return json({ error: "Note not found" }, 404);
  const note = await db.note.update({
    where: { id: existing.id },
    data: {
      title: typeof body.title === "string" && body.title.trim() ? body.title.trim().slice(0, 160) : existing.title,
      content: typeof body.content === "string" ? body.content.slice(0, 60000) : existing.content,
      tags: typeof body.tags === "string" ? body.tags.slice(0, 200) : existing.tags,
    },
  });
  return json({ note });
}

export async function DELETE(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return badRequest("Missing id.");
  await db.note.deleteMany({ where: { id, userId: user.id } });
  return json({ ok: true });
}
