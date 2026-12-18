import { json, readJson, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return json({ error: "Forbidden" }, 403);
  const q = (new URL(req.url).searchParams.get("q") || "").trim();
  const users = await db.user.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
          ],
        }
      : {},
    orderBy: { createdAt: "desc" },
    take: 60,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      plan: true,
      xp: true,
      streak: true,
      provider: true,
      createdAt: true,
      _count: { select: { runs: true, conversations: true } },
    },
  });
  return json({ users });
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return json({ error: "Forbidden" }, 403);
  const body = await readJson<{ id?: string; plan?: string; role?: string }>(req);
  if (!body.id) return badRequest("Missing user id.");
  if (body.id === admin.id && body.role && body.role !== "ADMIN") {
    return badRequest("You can't remove your own admin access.");
  }
  const data: Record<string, unknown> = {};
  if (body.plan && ["FREE", "STARTER", "PRO", "ULTIMATE"].includes(body.plan)) data.plan = body.plan;
  if (body.role && ["USER", "ADMIN"].includes(body.role)) data.role = body.role;
  if (!Object.keys(data).length) return badRequest("Nothing to update.");
  const user = await db.user.update({
    where: { id: body.id },
    data,
    select: { id: true, name: true, plan: true, role: true },
  });
  return json({ user });
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return json({ error: "Forbidden" }, 403);
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return badRequest("Missing id.");
  if (id === admin.id) return badRequest("You can't delete your own account here.");
  await db.user.delete({ where: { id } });
  return json({ ok: true });
}
