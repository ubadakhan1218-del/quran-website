import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { AiError, synthesizeSpeech } from "@/lib/ai";
import { enforceQuota, recordRun } from "@/lib/usage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VOICES = ["alloy", "echo", "fable", "onyx", "nova", "shimmer"];

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  const body = await readJson<{ text?: string; voice?: string }>(req);
  const text = (body.text || "").trim();
  if (!text) return badRequest("Nothing to speak yet.");
  const voice = VOICES.includes(body.voice || "") ? body.voice! : "alloy";

  try {
    await enforceQuota(user);
  } catch (err) {
    if (err instanceof AiError) return json({ error: err.message, code: err.code }, err.status);
    throw err;
  }

  const started = Date.now();
  try {
    const { body: audio, contentType } = await synthesizeSpeech(text, voice);
    await recordRun({
      userId: user.id,
      kind: "speech",
      model: process.env.AI_TTS_MODEL || "tts-1",
      latencyMs: Date.now() - started,
    });
    return new Response(audio, {
      headers: { "Content-Type": contentType, "Cache-Control": "no-store" },
    });
  } catch (err) {
    if (err instanceof AiError) {
      await recordRun({
        userId: user.id,
        kind: "speech",
        model: process.env.AI_TTS_MODEL || "tts-1",
        status: "error",
        error: err.message,
      });
      return json({ error: err.message, code: err.code }, err.status);
    }
    throw err;
  }
}
