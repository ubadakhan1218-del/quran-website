import { db } from "@/lib/db";
import { createSession, verifyPassword, publicUser, readJson, json, badRequest } from "@/lib/auth";
import { touchStreak } from "@/lib/gamification";

export async function POST(req: Request) {
  const { email, password } = await readJson<{ email?: string; password?: string }>(req);
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!cleanEmail || !password) return badRequest("Enter your email and password.");

  const user = await db.user.findUnique({ where: { email: cleanEmail } });
  if (!user || !user.passwordHash) {
    return badRequest("Those credentials don't match an account.", 401);
  }
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return badRequest("Those credentials don't match an account.", 401);

  await createSession(user.id);
  await touchStreak(user.id);

  return json({ user: publicUser(user) });
}
