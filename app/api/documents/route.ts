import { currentUser, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { extractPdfText, stripHtml } from "@/lib/pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 12 * 1024 * 1024;
const MAX_FILES = 5;
const TEXT_TYPES = ["text/", "application/json", "application/csv", "application/xml"];

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const documents = await db.document.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, mime: true, size: true, createdAt: true },
  });
  return json({ documents });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return badRequest("Upload at least one file.");
  }

  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (!files.length) return badRequest("Upload at least one file.");
  if (files.length > MAX_FILES) return badRequest(`Upload up to ${MAX_FILES} files at once.`);

  const created: unknown[] = [];
  const errors: string[] = [];

  for (const file of files) {
    if (file.size === 0) {
      errors.push(`${file.name}: empty file`);
      continue;
    }
    if (file.size > MAX_BYTES) {
      errors.push(`${file.name}: larger than 12 MB`);
      continue;
    }

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isText =
      TEXT_TYPES.some((t) => file.type.startsWith(t)) ||
      /\.(txt|md|markdown|csv|json|html?|xml|log)$/i.test(file.name);

    if (!isPdf && !isText) {
      errors.push(`${file.name}: only PDF and text files are supported`);
      continue;
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let text = "";
    try {
      if (isPdf) {
        text = extractPdfText(buffer);
      } else {
        const raw = buffer.toString("utf8");
        text = /\.html?$/i.test(file.name) || file.type === "text/html" ? stripHtml(raw) : raw;
      }
    } catch {
      errors.push(`${file.name}: could not read the file`);
      continue;
    }

    if (text.trim().length < 30) {
      errors.push(
        `${file.name}: no readable text found${isPdf ? " (scanned PDFs need OCR — paste the text instead)" : ""}`,
      );
      continue;
    }

    const doc = await db.document.create({
      data: {
        userId: user.id,
        name: file.name.slice(0, 160),
        mime: file.type || (isPdf ? "application/pdf" : "text/plain"),
        size: file.size,
        text: text.slice(0, 200000),
      },
      select: { id: true, name: true, mime: true, size: true, createdAt: true },
    });
    created.push(doc);
  }

  if (!created.length) {
    return json({ error: errors.join(" · ") || "Nothing could be read." }, 400);
  }
  return json({ documents: created, errors }, 201);
}

export async function DELETE(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return badRequest("Missing id.");
  await db.document.deleteMany({ where: { id, userId: user.id } });
  return json({ ok: true });
}
