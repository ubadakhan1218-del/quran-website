import { currentUser, readJson, json } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  const folder = url.searchParams.get("folder") || "";

  const where: Record<string, unknown> = { userId: user.id };
  if (folder && folder !== "All") where.folder = folder;
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { messages: { some: { content: { contains: q, mode: "insensitive" } } } },
    ];
  }

  const conversations = await db.conversation.findMany({
    where,
    orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
    take: 100,
    include: {
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { content: true, role: true } },
      _count: { select: { messages: true } },
    },
  });

  const folders = await db.conversation.findMany({
    where: { userId: user.id },
    select: { folder: true },
    distinct: ["folder"],
  });

  return json({
    conversations: conversations.map((c) => ({
      id: c.id,
      title: c.title,
      folder: c.folder,
      pinned: c.pinned,
      model: c.model,
      updatedAt: c.updatedAt,
      messageCount: c._count.messages,
      preview: c.messages[0]?.content?.slice(0, 140) || "",
    })),
    folders: ["All", ...folders.map((f) => f.folder)],
  });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const body = await readJson<{ title?: string; folder?: string }>(req);
  const conversation = await db.conversation.create({
    data: {
      userId: user.id,
      title: (body.title || "New conversation").slice(0, 64),
      folder: (body.folder || "General").slice(0, 32),
    },
  });
  return json({ conversation }, 201);
}
