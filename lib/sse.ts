export type SseHandlers = {
  onMeta?: (data: Record<string, unknown>) => void;
  onDelta?: (text: string) => void;
  onError?: (message: string) => void;
  onDone?: (data: Record<string, unknown>) => void;
};

export async function consumeSse(res: Response, handlers: SseHandlers) {
  const reader = res.body?.getReader();
  if (!reader) throw new Error("The response stream was empty.");
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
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
          if (evt.type === "meta") handlers.onMeta?.(evt);
          else if (evt.type === "delta") handlers.onDelta?.(String(evt.text || ""));
          else if (evt.type === "error") handlers.onError?.(String(evt.message || "Something went wrong."));
          else if (evt.type === "done") handlers.onDone?.(evt);
        } catch {
          /* ignore malformed frames */
        }
      }
    }
  }
}

export async function readError(res: Response) {
  try {
    const data = await res.json();
    return String(data?.error || `Request failed (${res.status}).`);
  } catch {
    return `Request failed (${res.status}).`;
  }
}
