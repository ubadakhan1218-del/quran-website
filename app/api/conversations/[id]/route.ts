import { currentUser, readJson, json } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

async function owned(id: string, userId: string) {
  return db.conversation.findFirst({ where: { id, userId } });
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const { id } = await params;
  const conversation = await owned(id, user.id);
  if (!conversation) return json({ error: "Not found" }, 404);
  const messages = await db.message.findMany({
    where: { conversationId: id },
    orderBy: { createdAt: "asc" },
  });
  return json({ conversation, messages });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const { id } = await params;
  const conversation = await owned(id, user.id);
  if (!conversation) return json({ error: "Not found" }, 404);

  const body = await readJson<{ title?: string; folder?: string; pinned?: boolean }>(req);
  const data: Record<string, unknown> = {};
  if (typeof body.title === "string" && body.title.trim()) data.title = body.title.trim().slice(0, 64);
  if (typeof body.folder === "string" && body.folder.trim()) data.folder = body.folder.trim().slice(0, 32);
  if (typeof body.pinned === "boolean") data.pinned = body.pinned;
  if (!Object.keys(data).length) return json({ error: "Nothing to update" }, 400);

  const updated = await db.conversation.update({ where: { id }, data });
  return json({ conversation: updated });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const { id } = await params;
  const conversation = await owned(id, user.id);
  if (!conversation) return json({ error: "Not found" }, 404);
  await db.conversation.delete({ where: { id } });
  return json({ ok: true });
}
