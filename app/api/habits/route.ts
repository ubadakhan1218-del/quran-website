import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { awardXp, dayKey } from "@/lib/gamification";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const since = dayKey(new Date(Date.now() - 6 * 86400000));
  const habits = await db.habit.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    include: { logs: { where: { day: { gte: since } }, select: { day: true } } },
  });
  return json({
    habits: habits.map((h) => ({
      id: h.id,
      name: h.name,
      icon: h.icon,
      streak: h.streak,
      bestStreak: h.bestStreak,
      lastDoneAt: h.lastDoneAt,
      days: h.logs.map((l) => l.day),
    })),
    today: dayKey(),
  });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const body = await readJson<{ name?: string; icon?: string; action?: string; id?: string }>(req);

  // Toggle today's check-in
  if (body.action === "check" && body.id) {
    const habit = await db.habit.findFirst({ where: { id: body.id, userId: user.id } });
    if (!habit) return json({ error: "Habit not found" }, 404);
    const today = dayKey();
    const existing = await db.habitLog.findFirst({ where: { habitId: habit.id, day: today } });

    if (existing) {
      await db.habitLog.delete({ where: { id: existing.id } });
      const streak = Math.max(0, habit.streak - 1);
      await db.habit.update({ where: { id: habit.id }, data: { streak } });
      return json({ checked: false, streak });
    }

    await db.habitLog.create({ data: { habitId: habit.id, day: today } });
    const yesterday = dayKey(new Date(Date.now() - 86400000));
    const hadYesterday = await db.habitLog.findFirst({
      where: { habitId: habit.id, day: yesterday },
    });
    const streak = hadYesterday ? habit.streak + 1 : 1;
    await db.habit.update({
      where: { id: habit.id },
      data: {
        streak,
        bestStreak: Math.max(habit.bestStreak, streak),
        lastDoneAt: new Date(),
      },
    });
    await awardXp(user.id, 2);
    return json({ checked: true, streak });
  }

  const name = (body.name || "").trim();
  if (!name) return badRequest("Name your habit.");
  const habit = await db.habit.create({
    data: { userId: user.id, name: name.slice(0, 80), icon: body.icon || "sparkles" },
  });
  return json({ habit }, 201);
}

export async function DELETE(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return badRequest("Missing id.");
  await db.habit.deleteMany({ where: { id, userId: user.id } });
  return json({ ok: true });
}
