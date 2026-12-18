import { currentUser, json, badRequest } from "@/lib/auth";
import { AiError, transcribeAudio } from "@/lib/ai";
import { enforceQuota, recordRun } from "@/lib/usage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 20 * 1024 * 1024;

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return badRequest("Upload an audio file.");
  }
  const file = form.get("audio");
  if (!(file instanceof File)) return badRequest("Upload an audio file.");
  if (file.size === 0) return badRequest("That audio file is empty.");
  if (file.size > MAX_BYTES) return badRequest("Audio files need to be under 20 MB.");

  try {
    await enforceQuota(user);
  } catch (err) {
    if (err instanceof AiError) return json({ error: err.message, code: err.code }, err.status);
    throw err;
  }

  const started = Date.now();
  try {
    const text = await transcribeAudio(file);
    await recordRun({
      userId: user.id,
      kind: "transcribe",
      model: process.env.AI_STT_MODEL || "whisper-1",
      latencyMs: Date.now() - started,
    });
    return json({ text });
  } catch (err) {
    if (err instanceof AiError) {
      await recordRun({
        userId: user.id,
        kind: "transcribe",
        model: process.env.AI_STT_MODEL || "whisper-1",
        status: "error",
        error: err.message,
      });
      return json({ error: err.message, code: err.code }, err.status);
    }
    throw err;
  }
}
