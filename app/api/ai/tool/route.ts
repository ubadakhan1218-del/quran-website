import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { AiError, openChatStream, resolveModel, webSearch } from "@/lib/ai";
import { enforceQuota, recordRun } from "@/lib/usage";
import { buildToolMessages, findTool } from "@/lib/tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  toolId?: string;
  values?: Record<string, string>;
  documentId?: string;
  model?: string;
};

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  const body = await readJson<Body>(req);
  const tool = findTool(body.toolId || "");
  if (!tool) return badRequest("Unknown tool.");

  const values = body.values || {};
  for (const field of tool.fields) {
    if (field.required && !(values[field.name] || "").trim()) {
      return badRequest(`${field.label} is required.`);
    }
  }

  try {
    await enforceQuota(user);
  } catch (err) {
    if (err instanceof AiError) return json({ error: err.message, code: err.code }, err.status);
    throw err;
  }

  let extraContext = "";
  if (tool.needsDocument) {
    if (!body.documentId) return badRequest("Choose a document first.");
    const doc = await db.document.findFirst({
      where: { id: body.documentId, userId: user.id },
    });
    if (!doc) return json({ error: "Document not found." }, 404);
    extraContext = `Document: ${doc.name}\n\n${doc.text.slice(0, 24000)}`;
  }

  let sources: { title: string; url: string; content: string }[] = [];
  if (tool.category === "research") {
    const primary = (values.topic || values.options || values.claims || values.keyword || "").trim();
    if (primary.length > 3) {
      const found = await webSearch(primary.slice(0, 200));
      if (found) {
        sources = found.results;
        if (found.results.length) {
          extraContext = [
            found.answer ? `Search overview: ${found.answer}` : "",
            ...found.results.map(
              (r, i) => `[${i + 1}] ${r.title} — ${r.url}\n${r.content.slice(0, 1200)}`,
            ),
          ]
            .filter(Boolean)
            .join("\n\n");
        }
      }
    }
  }

  const messages = buildToolMessages(tool, values, extraContext || undefined);
  const chosen = resolveModel(body.model || tool.model, user.plan);
  const started = Date.now();

  let result;
  try {
    result = await openChatStream({
      messages,
      model: chosen.model,
      temperature: tool.category === "creative" ? 0.9 : 0.65,
      maxTokens: 2400,
    });
  } catch (err) {
    if (err instanceof AiError) {
      await recordRun({
        userId: user.id,
        kind: `tool:${tool.id}`,
        model: chosen.model,
        status: "error",
        error: err.message,
      });
      return json({ error: err.message, code: err.code }, err.status);
    }
    throw err;
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({
            type: "meta",
            model: chosen.model,
            modelLabel: chosen.label,
            downgraded: chosen.downgraded,
            sources,
            usedWebSearch: sources.length > 0,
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
    await recordRun({
      userId: user.id,
      kind: `tool:${tool.id}`,
      model: chosen.model,
      tokens,
      latencyMs: Date.now() - started,
      status: text.trim() ? "ok" : "error",
      error: text.trim() ? undefined : "empty response",
    });
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
