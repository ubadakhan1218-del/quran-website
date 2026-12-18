import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const { id } = await params;
  const conversation = await db.conversation.findFirst({ where: { id, userId: user.id } });
  if (!conversation) return new Response("Not found", { status: 404 });

  const messages = await db.message.findMany({
    where: { conversationId: id },
    orderBy: { createdAt: "asc" },
  });

  const lines = [
    `# ${conversation.title}`,
    "",
    `Exported from Nexus AI · ${new Date().toISOString().slice(0, 10)}`,
    "",
    ...messages.map(
      (m) =>
        `## ${m.role === "user" ? "You" : "Assistant"}\n\n${m.content}\n\n_${new Date(
          m.createdAt,
        ).toLocaleString()}_\n`,
    ),
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slugify(conversation.title) || "conversation"}.md"`,
    },
  });
}
