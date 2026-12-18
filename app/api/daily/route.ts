import { json } from "@/lib/auth";
import { challengeForToday, sparkForToday } from "@/lib/daily";

export const dynamic = "force-dynamic";

export async function GET() {
  return json({ challenge: challengeForToday(), spark: sparkForToday() });
}
