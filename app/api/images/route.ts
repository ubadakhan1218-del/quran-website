import { currentUser, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const images = await db.imageAsset.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: { id: true, prompt: true, style: true, createdAt: true },
  });
  return json({
    images: images.map((i) => ({ ...i, url: `/api/images/${i.id}` })),
  });
}

export async function DELETE(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return badRequest("Missing id.");
  await db.imageAsset.deleteMany({ where: { id, userId: user.id } });
  return json({ ok: true });
}
