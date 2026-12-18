import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { AiError, generateImage } from "@/lib/ai";
import { enforceQuota, recordRun } from "@/lib/usage";
import { unlock } from "@/lib/gamification";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STYLES: Record<string, string> = {
  cinematic: "cinematic lighting, shallow depth of field, film grain, dramatic atmosphere",
  editorial: "editorial photography, natural light, 85mm lens, crisp detail",
  render3d: "3D render, soft studio lighting, subsurface scattering, octane render",
  illustration: "hand-drawn digital illustration, textured brushwork, expressive shapes",
  watercolour: "watercolour painting, bleeding pigments, soft paper texture",
  neon: "neon cyberpunk palette, volumetric haze, reflections, futuristic",
  minimal: "minimalist composition, generous negative space, flat lighting",
  poster: "bold poster design, high contrast typography space, graphic shapes",
};

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  const body = await readJson<{ prompt?: string; style?: string; size?: string }>(req);
  const prompt = (body.prompt || "").trim();
  if (prompt.length < 3) return badRequest("Describe the image you want.");
  if (prompt.length > 2000) return badRequest("Keep the prompt under 2,000 characters.");

  try {
    await enforceQuota(user);
  } catch (err) {
    if (err instanceof AiError) return json({ error: err.message, code: err.code }, err.status);
    throw err;
  }

  const style = body.style || "cinematic";
  const suffix = STYLES[style] || STYLES.cinematic;
  const started = Date.now();

  try {
    const { url } = await generateImage({
      prompt: `${prompt}. Style: ${suffix}. No text overlays.`,
      size: body.size || "1024x1024",
    });
    const asset = await db.imageAsset.create({
      data: { userId: user.id, prompt, style, url },
    });
    await recordRun({
      userId: user.id,
      kind: "image",
      model: process.env.AI_IMAGE_MODEL || "gpt-image-1",
      latencyMs: Date.now() - started,
      xp: 8,
    });
    await unlock(user.id, "maker");
    return json({
      image: {
        id: asset.id,
        prompt: asset.prompt,
        style: asset.style,
        createdAt: asset.createdAt,
        url: `/api/images/${asset.id}`,
      },
    });
  } catch (err) {
    if (err instanceof AiError) {
      await recordRun({
        userId: user.id,
        kind: "image",
        model: process.env.AI_IMAGE_MODEL || "gpt-image-1",
        status: "error",
        error: err.message,
      });
      return json({ error: err.message, code: err.code }, err.status);
    }
    throw err;
  }
}
