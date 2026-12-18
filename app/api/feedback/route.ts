import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const items = await db.feedback.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return json({ feedback: items });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const body = await readJson<{ kind?: string; message?: string }>(req);
  const message = (body.message || "").trim();
  if (message.length < 4) return badRequest("Tell us a little more.");
  const item = await db.feedback.create({
    data: {
      userId: user.id,
      kind: ["idea", "bug", "praise"].includes(body.kind || "") ? body.kind! : "idea",
      message: message.slice(0, 2000),
    },
  });
  return json({ feedback: item }, 201);
}
