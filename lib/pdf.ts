import zlib from "node:zlib";

function decodePdfString(input: string) {
  let out = "";
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (c !== "\\") {
      out += c;
      continue;
    }
    const next = input[++i];
    if (next === "n") out += "\n";
    else if (next === "r") out += "\r";
    else if (next === "t") out += "\t";
    else if (next === "b") out += "\b";
    else if (next === "f") out += "\f";
    else if (next === "(") out += "(";
    else if (next === ")") out += ")";
    else if (next === "\\") out += "\\";
    else if (next && next >= "0" && next <= "7") {
      let oct = next;
      for (let k = 0; k < 2 && input[i + 1] >= "0" && input[i + 1] <= "7"; k++) oct += input[++i];
      out += String.fromCharCode(parseInt(oct, 8));
    } else if (next) out += next;
  }
  return out;
}

function textFromContent(content: string) {
  if (!/(?:Tj|TJ)/.test(content)) return "";
  const pieces: string[] = [];
  const re = /\((?:\\.|[^\\()])*\)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(content))) {
    pieces.push(decodePdfString(match[0].slice(1, -1)));
  }
  return pieces.join(" ");
}

/**
 * Best-effort text extraction for text-based PDFs (no OCR).
 * Handles FlateDecode streams and plain text operators.
 */
export function extractPdfText(buffer: Buffer): string {
  const raw = buffer.toString("latin1");
  const chunks: string[] = [];
  const streamRe = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;

  while ((match = streamRe.exec(raw))) {
    const slice = Buffer.from(match[1], "latin1");
    let content = "";
    try {
      content = zlib.inflateSync(slice).toString("latin1");
    } catch {
      content = slice.toString("latin1");
    }
    const text = textFromContent(content);
    if (text.trim()) chunks.push(text);
  }

  const cleaned = chunks
    .join("\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return cleaned;
}

export function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
