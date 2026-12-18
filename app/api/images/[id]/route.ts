import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { id } = await params;
  const asset = await db.imageAsset.findFirst({ where: { id, userId: user.id } });
  if (!asset) return new Response("Not found", { status: 404 });

  if (asset.url.startsWith("http")) {
    return Response.redirect(asset.url, 302);
  }

  const match = asset.url.match(/^data:(image\/[a-z]+);base64,(.+)$/s);
  if (!match) return new Response("Unsupported image", { status: 415 });

  const bytes = Buffer.from(match[2], "base64");
  return new Response(bytes, {
    headers: {
      "Content-Type": match[1],
      "Cache-Control": "private, max-age=31536000, immutable",
      "Content-Length": String(bytes.length),
    },
  });
}
