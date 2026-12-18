import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { AiError, completeJson, resolveModel, type ChatMessage } from "@/lib/ai";
import { enforceQuota, recordRun } from "@/lib/usage";
import { unlock } from "@/lib/gamification";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  kind?: "quiz" | "flashcards" | "planner" | "insight";
  values?: Record<string, string>;
};

const KINDS: Record<string, (v: Record<string, string>) => { system: string; user: string }> = {
  quiz: (v) => ({
    system:
      "You are an exam writer. Return ONLY JSON with the shape {\"questions\":[{\"question\":string,\"options\":[4 strings],\"answer\":number (index of the correct option),\"explanation\":string}]}. Exactly one option is correct. No prose outside JSON.",
    user: `Topic: ${v.topic || "general knowledge"}\nQuestions: ${v.count || 5}\nDifficulty: ${v.difficulty || "Medium"}`,
  }),
  flashcards: (v) => ({
    system:
      "You are a study coach. Return ONLY JSON with the shape {\"title\":string,\"cards\":[{\"front\":string,\"back\":string}]}. Cards must be specific and testable, fronts short questions or terms, backs 1-3 sentences. No prose outside JSON.",
    user: `Topic: ${v.topic || "general knowledge"}\nCards: ${v.count || 8}`,
  }),
  planner: (v) => ({
    system:
      "You are an executive productivity coach. Return ONLY JSON with the shape {\"headline\":string,\"blocks\":[{\"time\":string,\"task\":string,\"why\":string}],\"notes\":[string]}. Respect the available hours, front-load deep work, batch shallow tasks. No prose outside JSON.",
    user: `Tasks: ${v.tasks || ""}\nHours available: ${v.hours || 8}\nPeak energy: ${v.energy || "Morning"}`,
  }),
  insight: (v) => ({
    system:
      "You are a thoughtful productivity analyst. Return ONLY JSON with the shape {\"headline\":string,\"body\":string,\"actions\":[string,string,string]}. Be concrete and encouraging, never generic. No prose outside JSON.",
    user: `Context about the user's week: ${v.context || "A new user just joined the platform."}`,
  }),
};

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  const body = await readJson<Body>(req);
  const builder = KINDS[body.kind || ""];
  if (!builder) return badRequest("Unknown request kind.");

  try {
    await enforceQuota(user);
  } catch (err) {
    if (err instanceof AiError) return json({ error: err.message, code: err.code }, err.status);
    throw err;
  }

  const { system, user: prompt } = builder(body.values || {});
  const messages: ChatMessage[] = [
    { role: "system", content: system },
    { role: "user", content: prompt },
  ];

  const chosen = resolveModel(body.kind === "insight" ? "fast" : "default", user.plan);
  const started = Date.now();

  try {
    const { data, tokens } = await completeJson<Record<string, unknown>>({
      messages,
      model: chosen.model,
      temperature: body.kind === "quiz" ? 0.8 : 0.6,
    });
    await recordRun({
      userId: user.id,
      kind: `json:${body.kind}`,
      model: chosen.model,
      tokens,
      latencyMs: Date.now() - started,
    });
    if (body.kind === "flashcards") await unlock(user.id, "scholar");
    return json({ data, model: chosen.model });
  } catch (err) {
    if (err instanceof AiError) {
      await recordRun({
        userId: user.id,
        kind: `json:${body.kind}`,
        model: chosen.model,
        status: "error",
        error: err.message,
      });
      return json({ error: err.message, code: err.code }, err.status);
    }
    throw err;
  }
}
