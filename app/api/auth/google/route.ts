import { redirect } from "next/navigation";
import { googleConfigured, originOf } from "@/lib/google";

export async function GET(req: Request) {
  if (!googleConfigured()) redirect("/login?error=google");

  const redirectUri = `${originOf(req)}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "select_account",
  });
  redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}
