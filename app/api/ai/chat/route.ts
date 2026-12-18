import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { AiError, openChatStream, resolveModel, type ChatMessage } from "@/lib/ai";
import { enforceQuota, recordRun } from "@/lib/usage";
import { unlock } from "@/lib/gamification";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  conversationId?: string;
  message?: string;
  model?: string;
  personality?: string;
  regenerate?: boolean;
  editMessageId?: string;
};

function systemPrompt(
  user: { assistantName: string; assistantPersona: string; assistantInstructions: string },
  memories: string[],
  personality?: string,
) {
  return [
    `You are ${user.assistantName}, the user's personal AI assistant inside Nexus AI.`,
    `Personality: ${personality || user.assistantPersona}`,
    user.assistantInstructions ? `Standing instructions from the user: ${user.assistantInstructions}` : "",
    memories.length
      ? `Long-term memory about this user (use it naturally, never recite it):\n${memories
          .map((m) => `- ${m}`)
          .join("\n")}`
      : "",
    "Answer with clean markdown. Be direct, warm and genuinely useful. Say when you are unsure.",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  const body = await readJson<Body>(req);
  const message = (body.message || "").trim();
  if (!message && !body.regenerate) return badRequest("A message is required.");
  if (message.length > 12000) return badRequest("That message is too long (12,000 characters max).");

  try {
    await enforceQuota(user);
  } catch (err) {
    if (err instanceof AiError) return json({ error: err.message, code: err.code }, err.status);
    throw err;
  }

  let conversation = body.conversationId
    ? await db.conversation.findFirst({
        where: { id: body.conversationId, userId: user.id },
      })
    : null;

  if (body.conversationId && !conversation) {
    return json({ error: "Conversation not found." }, 404);
  }

  if (!conversation) {
    conversation = await db.conversation.create({
      data: {
        userId: user.id,
        title: (message || "New conversation").slice(0, 64),
        model: body.model || "default",
        personality: body.personality || "Nova",
      },
    });
  }

  // Edit: drop the edited message and everything after it.
  if (body.editMessageId) {
    const target = await db.message.findFirst({
      where: { id: body.editMessageId, conversationId: conversation.id },
    });
    if (target) {
      await db.message.deleteMany({
        where: { conversationId: conversation.id, createdAt: { gte: target.createdAt } },
      });
    }
  }

  // Regenerate: drop the trailing assistant message.
  if (body.regenerate) {
    const last = await db.message.findFirst({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "desc" },
    });
    if (last?.role === "assistant") await db.message.delete({ where: { id: last.id } });
  }

  if (message) {
    await db.message.create({
      data: { conversationId: conversation.id, userId: user.id, role: "user", content: message },
    });
    const lower = message.toLowerCase();
    const rememberMatch = lower.match(/^remember(?: that)?[:,]?\s+(.{6,400})/);
    if (rememberMatch && user.memoryEnabled) {
      await db.memory.create({
        data: { userId: user.id, content: rememberMatch[1].trim(), source: "chat" },
      });
    }
  }

  const history = await db.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const memories = user.memoryEnabled
    ? (
        await db.memory.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          take: 20,
        })
      ).map((m) => m.content)
    : [];

  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt(user, memories, body.personality) },
    ...history
      .slice()
      .reverse()
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
  ];

  const chosen = resolveModel(body.model, user.plan);
  const started = Date.now();
  const conversationId = conversation.id;

  let result;
  try {
    result = await openChatStream({
      messages,
      model: chosen.model,
      temperature: 0.75,
      maxTokens: 2200,
    });
  } catch (err) {
    if (err instanceof AiError) {
      await recordRun({
        userId: user.id,
        kind: "chat",
        model: chosen.model,
        status: "error",
        error: err.message,
      });
      return json({ error: err.message, code: err.code }, err.status);
    }
    throw err;
  }

  const encoder = new TextEncoder();
  const body$ = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({
            type: "meta",
            conversationId,
            model: chosen.model,
            modelLabel: chosen.label,
            downgraded: chosen.downgraded,
          })}\n\n`,
        ),
      );
      const reader = result.stream.getReader();
      const pump = async () => {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            controller.enqueue(value);
          }
        } finally {
          try {
            controller.close();
          } catch {
            /* closed */
          }
        }
      };
      pump();
    },
  });

  result.done.then(async ({ text, tokens }) => {
    if (text.trim()) {
      await db.message.create({
        data: {
          conversationId,
          userId: user.id,
          role: "assistant",
          content: text,
          model: chosen.model,
          tokens,
        },
      });
      await db.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      });
      const count = await db.message.count({ where: { conversationId, role: "user" } });
      if (count >= 25) await unlock(user.id, "conversationalist");
    }
    await recordRun({
      userId: user.id,
      kind: "chat",
      model: chosen.model,
      tokens,
      latencyMs: Date.now() - started,
      status: text.trim() ? "ok" : "error",
      error: text.trim() ? undefined : "empty response",
    });
  });

  return new Response(body$, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
