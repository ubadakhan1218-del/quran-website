import { currentUser, publicUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { usageSummary } from "@/lib/usage";
import { isAiConfigured } from "@/lib/ai";
import { achievementsFor, levelInfo } from "@/lib/gamification";

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const [usage, achievements] = await Promise.all([
    usageSummary(user),
    achievementsFor(user.id),
  ]);
  return json({
    user: publicUser(user),
    usage,
    aiReady: isAiConfigured(),
    level: levelInfo(user.xp),
    achievements,
  });
}

const ALLOWED = [
  "name",
  "theme",
  "accent",
  "assistantName",
  "assistantPersona",
  "assistantInstructions",
  "memoryEnabled",
  "avatarUrl",
] as const;

export async function PATCH(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  const body = await readJson<Record<string, unknown>>(req);
  const data: Record<string, unknown> = {};
  for (const key of ALLOWED) {
    if (!(key in body)) continue;
    const value = body[key];
    if (key === "memoryEnabled") {
      data[key] = Boolean(value);
    } else if (typeof value === "string") {
      data[key] = value.slice(0, key === "assistantInstructions" || key === "assistantPersona" ? 4000 : 120);
    }
  }

  if (typeof data.name === "string" && data.name.trim().length < 2) {
    return badRequest("Name needs at least 2 characters.");
  }
  if (Object.keys(data).length === 0) return badRequest("Nothing to update.");

  const updated = await db.user.update({ where: { id: user.id }, data });
  return json({ user: publicUser(updated) });
}
