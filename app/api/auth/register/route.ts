import { db } from "@/lib/db";
import { createSession, hashPassword, publicUser, readJson, json, badRequest } from "@/lib/auth";
import { touchStreak } from "@/lib/gamification";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const { name, email, password } = await readJson<{
    name?: string;
    email?: string;
    password?: string;
  }>(req);

  const cleanName = (name || "").trim();
  const cleanEmail = (email || "").trim().toLowerCase();

  if (cleanName.length < 2) return badRequest("Please enter your name.");
  if (!EMAIL_RE.test(cleanEmail)) return badRequest("That email address doesn't look right.");
  if (!password || password.length < 8)
    return badRequest("Passwords need at least 8 characters.");

  const existing = await db.user.findUnique({ where: { email: cleanEmail } });
  if (existing) return badRequest("An account with that email already exists.", 409);

  const isFirstUser = (await db.user.count()) === 0;

  const user = await db.user.create({
    data: {
      name: cleanName,
      email: cleanEmail,
      passwordHash: await hashPassword(password),
      role: isFirstUser ? "ADMIN" : "USER",
    },
  });

  await createSession(user.id);
  await touchStreak(user.id);

  return json({ user: publicUser(user) }, 201);
}
