import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { touchStreak } from "@/lib/gamification";
import { googleConfigured, originOf } from "@/lib/google";

export async function GET(req: Request) {
  if (!googleConfigured()) redirect("/login?error=google");

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (!code) redirect("/login?error=google");

  const redirectUri = `${originOf(req)}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: code!,
        client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) redirect("/login?error=google");
    const tokens = await tokenRes.json();

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!profileRes.ok) redirect("/login?error=google");
    const profile = await profileRes.json();
    const email = String(profile.email || "").toLowerCase();
    if (!email) redirect("/login?error=google");

    const existing = await db.user.findUnique({ where: { email } });
    const user =
      existing ||
      (await db.user.create({
        data: {
          email,
          name: profile.name || email.split("@")[0],
          avatarUrl: profile.picture || null,
          provider: "google",
          role: (await db.user.count()) === 0 ? "ADMIN" : "USER",
        },
      }));

    if (!existing && profile.picture) {
      await db.user.update({ where: { id: user.id }, data: { avatarUrl: profile.picture } });
    }

    await createSession(user.id);
    await touchStreak(user.id);
    redirect("/dashboard");
  } catch {
    redirect("/login?error=google");
  }
}
