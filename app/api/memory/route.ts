import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const memories = await db.memory.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return json({ memories, enabled: user.memoryEnabled });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const { content } = await readJson<{ content?: string }>(req);
  const clean = (content || "").trim();
  if (clean.length < 3) return badRequest("Memory needs a little more detail.");
  if (clean.length > 500) return badRequest("Keep memories under 500 characters.");
  const memory = await db.memory.create({
    data: { userId: user.id, content: clean, source: "manual" },
  });
  return json({ memory }, 201);
}

export async function DELETE(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return badRequest("Missing id.");
  await db.memory.deleteMany({ where: { id, userId: user.id } });
  return json({ ok: true });
}
