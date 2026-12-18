import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { unlock } from "@/lib/gamification";

export const dynamic = "force-dynamic";

type Card = { front: string; back: string };

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const decks = await db.deck.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return json({ decks });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const body = await readJson<{ title?: string; topic?: string; cards?: Card[] }>(req);
  const cards = Array.isArray(body.cards)
    ? body.cards
        .filter((c) => c && typeof c.front === "string" && typeof c.back === "string")
        .slice(0, 60)
    : [];
  if (!cards.length) return badRequest("A deck needs at least one card.");
  const deck = await db.deck.create({
    data: {
      userId: user.id,
      title: (body.title || body.topic || "Untitled deck").slice(0, 120),
      topic: (body.topic || "").slice(0, 120),
      cards,
    },
  });
  await unlock(user.id, "scholar");
  return json({ deck }, 201);
}

export async function DELETE(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return badRequest("Missing id.");
  await db.deck.deleteMany({ where: { id, userId: user.id } });
  return json({ ok: true });
}
