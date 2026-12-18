import { db } from "./db";
import { ACHIEVEMENTS, LEVEL_SPAN, levelInfo } from "./level";

export { ACHIEVEMENTS, LEVEL_SPAN, levelInfo };
export type { AchievementDef } from "./level";

export async function unlock(userId: string, code: string) {
  try {
    await db.achievement.create({ data: { userId, code } });
  } catch {
    /* already unlocked */
  }
}

export async function awardXp(userId: string, amount: number) {
  const before = await db.user.findUnique({ where: { id: userId } });
  if (!before) return null;
  const updated = await db.user.update({
    where: { id: userId },
    data: { xp: { increment: amount } },
  });
  const beforeLevel = levelInfo(before.xp).level;
  const afterLevel = levelInfo(updated.xp).level;
  if (before.xp === 0) await unlock(userId, "first-spark");
  if (afterLevel >= 5 && beforeLevel < 5) await unlock(userId, "level-5");
  if (afterLevel > beforeLevel) await unlock(userId, "explorer");
  return updated;
}

export function dayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export async function touchStreak(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) return null;
  const today = dayKey();
  if (user.lastActiveDay === today) return user;
  const yesterday = dayKey(new Date(Date.now() - 86400000));
  const streak = user.lastActiveDay === yesterday ? user.streak + 1 : 1;
  const updated = await db.user.update({
    where: { id: userId },
    data: { streak, lastActiveDay: today },
  });
  if (streak >= 3) await unlock(userId, "streak-3");
  if (streak >= 7) await unlock(userId, "streak-7");
  return updated;
}

export async function achievementsFor(userId: string) {
  const rows = await db.achievement.findMany({ where: { userId } });
  const unlockedAt = new Map(rows.map((r) => [r.code, r.unlockedAt]));
  return ACHIEVEMENTS.map((a) => ({
    ...a,
    unlocked: unlockedAt.has(a.code),
    unlockedAt: unlockedAt.get(a.code) ?? null,
  }));
}
