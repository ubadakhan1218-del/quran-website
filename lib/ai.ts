export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export class AiError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export type AiSettings = {
  configured: boolean;
  baseUrl: string;
  key: string;
  fastModel: string;
  defaultModel: string;
  smartModel: string;
  imageModel: string;
  ttsModel: string;
  sttModel: string;
};

export function aiSettings(): AiSettings {
  const key = (process.env.OPENAI_API_KEY || process.env.AI_API_KEY || "").trim();
  return {
    configured: key.length > 8,
    baseUrl: (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, ""),
    key,
    fastModel: process.env.AI_MODEL_FAST || "gpt-4o-mini",
    defaultModel: process.env.AI_MODEL_DEFAULT || "gpt-4o-mini",
    smartModel: process.env.AI_MODEL_SMART || "gpt-4o",
    imageModel: process.env.AI_IMAGE_MODEL || "gpt-image-1",
    ttsModel: process.env.AI_TTS_MODEL || "tts-1",
    sttModel: process.env.AI_STT_MODEL || "whisper-1",
  };
}

export const isAiConfigured = () => aiSettings().configured;

export type ModelId = "fast" | "default" | "smart";

export function modelCatalog() {
  const s = aiSettings();
  return [
    {
      id: "fast" as ModelId,
      label: "Aurora Flash",
      model: s.fastModel,
      blurb: "Instant answers for everyday work",
      minPlan: "FREE",
    },
    {
      id: "default" as ModelId,
      label: "Aurora Core",
      model: s.defaultModel,
      blurb: "Balanced reasoning and speed",
      minPlan: "STARTER",
    },
    {
      id: "smart" as ModelId,
      label: "Aurora Prime",
      model: s.smartModel,
      blurb: "Deepest reasoning for hard problems",
      minPlan: "PRO",
    },
  ];
}

const PLAN_RANK: Record<string, number> = { FREE: 0, STARTER: 1, PRO: 2, ULTIMATE: 3 };

export function resolveModel(requested: string | undefined, plan: string) {
  const catalog = modelCatalog();
  const wanted = catalog.find((m) => m.id === requested) || catalog[0];
  const allowed = PLAN_RANK[plan] >= PLAN_RANK[wanted.minPlan];
  const chosen = allowed ? wanted : catalog[0];
  return { ...chosen, downgraded: !allowed };
}

export function aiNotConfigured() {
  return new AiError(
    "AI_NOT_CONFIGURED",
    "The AI engine is not connected yet. Add an OPENAI_API_KEY in Secrets and every studio switches on instantly.",
    503,
  );
}

function mapUpstreamError(status: number, detail: string) {
  if (status === 401 || status === 403) {
    return new AiError(
      "AI_AUTH",
      "The AI provider rejected the API key. Update OPENAI_API_KEY in Secrets.",
      502,
    );
  }
  if (status === 429) {
    if (/insufficient_quota|credit_balance_exhausted|exceeded your current quota/i.test(detail)) {
      return new AiError(
        "AI_QUOTA",
        "The AI provider account has no credits left. Add credits to your provider account or switch to another provider key.",
        402,
      );
    }
    return new AiError(
      "AI_RATE_LIMIT",
      "The AI provider is rate limiting requests right now. Try again in a moment.",
      429,
    );
  }
  if (status === 404) {
    return new AiError(
      "AI_MODEL",
      "That model is not available on the configured provider. Check AI_MODEL_* in Secrets.",
      502,
    );
  }
  return new AiError("AI_UPSTREAM", `AI provider error (${status}): ${detail.slice(0, 220)}`, 502);
}

async function post(path: string, body: unknown) {
  const s = aiSettings();
  if (!s.configured) throw aiNotConfigured();
  let res: Response;
  try {
    res = await fetch(`${s.baseUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${s.key}`,
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AiError(
      "AI_UNREACHABLE",
      "Could not reach the AI provider. Check the network or AI_BASE_URL.",
      502,
    );
  }
  if (!res.ok) throw mapUpstreamError(res.status, await res.text());
  return res;
}

export type StreamResult = {
  stream: ReadableStream<Uint8Array>;
  done: Promise<{ text: string; tokens: number }>;
};

/**
 * Streams a chat completion, normalising the provider SSE into
 * `data: {"type":"delta"|"done"|"error", ...}` events.
 */
export async function openChatStream(opts: {
  messages: ChatMessage[];
  model: string;
  temperature?: number;
  maxTokens?: number;
}): Promise<StreamResult> {
  const res = await post("/chat/completions", {
    model: opts.model,
    messages: opts.messages,
    temperature: opts.temperature ?? 0.7,
    max_tokens: opts.maxTokens ?? 1800,
    stream: true,
    stream_options: { include_usage: true },
  });

  const encoder = new TextEncoder();
  let text = "";
  let tokens = 0;
  let settle: (v: { text: string; tokens: number }) => void = () => {};
  const done = new Promise<{ text: string; tokens: number }>((resolve) => {
    settle = resolve;
  });

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (payload: unknown) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      try {
        if (!reader) throw new Error("no body");
        while (true) {
          const { done: finished, value } = await reader.read();
          if (finished) break;
          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split("\n\n");
          buffer = blocks.pop() || "";
          for (const block of blocks) {
            for (const line of block.split("\n")) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data:")) continue;
              const payload = trimmed.slice(5).trim();
              if (!payload || payload === "[DONE]") continue;
              try {
                const evt = JSON.parse(payload);
                const delta = evt.choices?.[0]?.delta?.content;
                if (typeof delta === "string" && delta.length) {
                  text += delta;
                  send({ type: "delta", text: delta });
                }
                if (evt.usage?.total_tokens) tokens = evt.usage.total_tokens;
              } catch {
                /* ignore keep-alive noise */
              }
            }
          }
        }
        send({ type: "done", tokens, chars: text.length });
      } catch {
        send({ type: "error", message: "The response stream was interrupted." });
      } finally {
        try {
          controller.close();
        } catch {
          /* already closed */
        }
        settle({ text, tokens });
      }
    },
    cancel() {
      settle({ text, tokens });
    },
  });

  return { stream, done };
}

export async function completeText(opts: {
  messages: ChatMessage[];
  model: string;
  temperature?: number;
  maxTokens?: number;
}): Promise<{ text: string; tokens: number }> {
  const res = await post("/chat/completions", {
    model: opts.model,
    messages: opts.messages,
    temperature: opts.temperature ?? 0.4,
    max_tokens: opts.maxTokens ?? 1200,
  });
  const data = await res.json();
  return {
    text: data?.choices?.[0]?.message?.content ?? "",
    tokens: data?.usage?.total_tokens ?? 0,
  };
}

export async function completeJson<T>(opts: {
  messages: ChatMessage[];
  model: string;
  temperature?: number;
}): Promise<{ data: T; tokens: number }> {
  const base = {
    model: opts.model,
    messages: opts.messages,
    temperature: opts.temperature ?? 0.5,
    response_format: { type: "json_object" as const },
  };
  let res: Response;
  try {
    res = await post("/chat/completions", base);
  } catch (err) {
    if (err instanceof AiError && err.code === "AI_UPSTREAM") {
      res = await post("/chat/completions", { ...base, response_format: undefined });
    } else {
      throw err;
    }
  }
  const payload = await res.json();
  const raw: string = payload?.choices?.[0]?.message?.content ?? "{}";
  const cleaned = raw.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  let parsed: T;
  try {
    parsed = JSON.parse(cleaned) as T;
  } catch {
    throw new AiError("AI_PARSE", "The model returned an unexpected format. Try again.", 502);
  }
  return { data: parsed, tokens: payload?.usage?.total_tokens ?? 0 };
}

export async function generateImage(opts: {
  prompt: string;
  size?: string;
}): Promise<{ url: string }> {
  const s = aiSettings();
  const res = await post("/images/generations", {
    model: s.imageModel,
    prompt: opts.prompt,
    n: 1,
    size: opts.size || "1024x1024",
  });
  const data = await res.json();
  const item = data?.data?.[0];
  if (item?.b64_json) return { url: `data:image/png;base64,${item.b64_json}` };
  if (item?.url) return { url: item.url as string };
  throw new AiError("AI_IMAGE", "The image provider returned no image.", 502);
}

export async function transcribeAudio(file: File): Promise<string> {
  const s = aiSettings();
  if (!s.configured) throw aiNotConfigured();
  const form = new FormData();
  form.append("file", file, file.name || "audio.webm");
  form.append("model", s.sttModel);
  const res = await fetch(`${s.baseUrl}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${s.key}` },
    body: form,
  });
  if (!res.ok) throw mapUpstreamError(res.status, await res.text());
  const data = await res.json();
  return String(data?.text || "");
}

export async function synthesizeSpeech(
  text: string,
  voice = "alloy",
): Promise<{ body: ReadableStream<Uint8Array> | null; contentType: string }> {
  const s = aiSettings();
  const res = await post("/audio/speech", {
    model: s.ttsModel,
    voice,
    input: text.slice(0, 3800),
    response_format: "mp3",
  });
  return {
    body: res.body,
    contentType: res.headers.get("content-type") || "audio/mpeg",
  };
}

export async function webSearch(query: string) {
  const key = process.env.TAVILY_API_KEY?.trim();
  if (!key || key.length < 8) return null;
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: key,
        query,
        max_results: 6,
        include_answer: true,
        search_depth: "advanced",
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      answer: typeof data?.answer === "string" ? data.answer : "",
      results: Array.isArray(data?.results)
        ? data.results.map((r: any) => ({
            title: String(r.title || ""),
            url: String(r.url || ""),
            content: String(r.content || ""),
          }))
        : [],
    };
  } catch {
    return null;
  }
}
