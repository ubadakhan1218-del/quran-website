"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ToolDef } from "@/lib/tools";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, EmptyState } from "@/components/ui/primitives";
import { Markdown } from "@/components/ui/Markdown";
import { useToast } from "@/components/ui/Toast";
import { useUser } from "@/components/shell/UserProvider";
import { consumeSse, readError } from "@/lib/sse";
import { cn, copyText, downloadText } from "@/lib/utils";

type Doc = { id: string; name: string };

export function StudioWorkbench({
  tools,
  initialId,
}: {
  tools: ToolDef[];
  initialId?: string;
}) {
  const [toolId, setToolId] = useState(
    initialId && tools.some((t) => t.id === initialId) ? initialId : tools[0].id,
  );
  const [values, setValues] = useState<Record<string, string>>({});
  const [docId, setDocId] = useState("");
  const [docs, setDocs] = useState<Doc[]>([]);
  const [query, setQuery] = useState("");
  const [output, setOutput] = useState("");
  const [meta, setMeta] = useState<Record<string, unknown> | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const { refresh, aiReady } = useUser();
  const { toast } = useToast();

  const tool = useMemo(
    () => tools.find((t) => t.id === toolId) || tools[0],
    [toolId, tools],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tools;
    return tools.filter((t) => `${t.name} ${t.blurb}`.toLowerCase().includes(q));
  }, [tools, query]);

  const needsDocs = tools.some((t) => t.needsDocument);

  useEffect(() => {
    setValues({});
    setOutput("");
    setError("");
    setMeta(null);
  }, [tool.id]);

  useEffect(() => {
    if (!needsDocs) return;
    fetch("/api/documents")
      .then((r) => (r.ok ? r.json() : { documents: [] }))
      .then((d) => setDocs(d.documents || []))
      .catch(() => setDocs([]));
  }, [needsDocs]);

  const setField = (name: string, value: string) =>
    setValues((prev) => ({ ...prev, [name]: value }));

  const run = async () => {
    if (running) return;
    setError("");
    for (const field of tool.fields) {
      if (field.required && !(values[field.name] || "").trim()) {
        setError(`${field.label} is required.`);
        return;
      }
    }
    if (tool.needsDocument && !docId) {
      setError("Choose a document first.");
      return;
    }

    setRunning(true);
    setOutput("");
    setMeta(null);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/ai/tool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolId: tool.id, values, documentId: docId || undefined }),
        signal: controller.signal,
      });
      if (!res.ok) {
        setError(await readError(res));
        setRunning(false);
        return;
      }
      await consumeSse(res, {
        onMeta: (m) => setMeta(m),
        onDelta: (t) => setOutput((prev) => prev + t),
        onError: (m) => setError(m),
        onDone: () => refresh(),
      });
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError("The connection dropped. Try again.");
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  const stop = () => {
    abortRef.current?.abort();
    setRunning(false);
  };

  const saveToNotes = async () => {
    if (!output) return;
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `${tool.name} — ${new Date().toLocaleDateString()}`,
        content: output,
        tags: tool.category,
      }),
    });
    if (res.ok) toast("Saved to your notes library.");
    else toast("Could not save that note.", "error");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[17rem_1fr]">
      <div className="glass rounded-2xl p-3">
        <div className="relative mb-2">
          <Icon
            name="search"
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[rgb(var(--soft))]"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a tool"
            className="input-base h-9 pl-8 text-[0.78rem]"
            aria-label="Find a tool"
          />
        </div>
        <ul className="max-h-[26rem] space-y-0.5 overflow-y-auto pr-0.5 lg:max-h-[calc(100dvh-16rem)]">
          {visible.map((t) => (
            <li key={t.id}>
              <button
                onClick={() => setToolId(t.id)}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-xl px-2 py-2 text-left transition",
                  t.id === tool.id
                    ? "bg-[rgb(var(--accent)/0.14)]"
                    : "hover:bg-[rgb(var(--ink)/0.06)]",
                )}
              >
                <Icon
                  name={t.icon}
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    t.id === tool.id ? "text-[rgb(var(--accent))]" : "text-[rgb(var(--soft))]",
                  )}
                />
                <span className="min-w-0">
                  <span className="block truncate text-[0.8rem] font-semibold text-[rgb(var(--ink))]">
                    {t.name}
                  </span>
                  <span className="block text-[0.68rem] leading-snug text-[rgb(var(--soft))]">
                    {t.blurb}
                  </span>
                </span>
              </button>
            </li>
          ))}
          {!visible.length ? (
            <li className="px-2 py-4 text-center text-[0.72rem] text-[rgb(var(--soft))]">
              No tools match “{query}”.
            </li>
          ) : null}
        </ul>
      </div>

      <div className="space-y-4">
        <div className="glass rounded-2xl p-4">
          <div className="mb-3 flex items-start gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--accent))]">
              <Icon name={tool.icon} className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 className="font-display text-sm font-semibold text-[rgb(var(--ink))]">
                {tool.name}
              </h3>
              <p className="text-[0.72rem] text-[rgb(var(--soft))]">{tool.blurb}</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {tool.needsDocument ? (
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
                  Document
                </span>
                <select
                  value={docId}
                  onChange={(e) => setDocId(e.target.value)}
                  className="input-base"
                >
                  <option value="">Choose an uploaded document…</option>
                  {docs.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                {!docs.length ? (
                  <span className="mt-1 block text-[0.68rem] text-[rgb(var(--soft))]">
                    No documents yet — upload one in the Documents studio first.
                  </span>
                ) : null}
              </label>
            ) : null}

            {tool.fields.map((field) => (
              <label
                key={field.name}
                className={cn("block", field.type === "textarea" && "sm:col-span-2")}
              >
                <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
                  {field.label}
                  {field.required ? <span className="text-[rgb(var(--accent))]"> *</span> : null}
                </span>
                {field.type === "textarea" ? (
                  <textarea
                    value={values[field.name] || ""}
                    onChange={(e) => setField(field.name, e.target.value)}
                    placeholder={field.placeholder}
                    rows={4}
                    className="input-base resize-y"
                  />
                ) : field.type === "select" ? (
                  <select
                    value={values[field.name] || field.default || field.options?.[0] || ""}
                    onChange={(e) => setField(field.name, e.target.value)}
                    className="input-base"
                  >
                    {field.options?.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={values[field.name] || ""}
                    onChange={(e) => setField(field.name, e.target.value)}
                    placeholder={field.placeholder}
                    className="input-base"
                  />
                )}
              </label>
            ))}
          </div>

          {error ? (
            <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-rose-500/10 px-3 py-2 text-[0.75rem] text-rose-300">
              <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </p>
          ) : null}

          {!aiReady ? (
            <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-amber-500/10 px-3 py-2 text-[0.75rem] text-amber-300">
              <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              The AI engine is not connected yet — add an API key in Secrets and this studio goes live.
            </p>
          ) : null}

          <div className="mt-3 flex items-center gap-2">
            <Button onClick={run} loading={running} icon="sparkles" disabled={!aiReady}>
              {tool.cta}
            </Button>
            {running ? (
              <Button variant="soft" onClick={stop} icon="square">
                Stop
              </Button>
            ) : null}
            <span className="ml-auto text-[0.68rem] text-[rgb(var(--soft))]">
              Counts as 1 AI run
            </span>
          </div>
        </div>

        <div className="glass min-h-[18rem] rounded-2xl p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h3 className="font-display text-sm font-semibold text-[rgb(var(--ink))]">Result</h3>
            {meta?.modelLabel ? <Badge tone="accent">{String(meta.modelLabel)}</Badge> : null}
            {meta?.usedWebSearch ? <Badge tone="success">Live sources</Badge> : null}
            {running ? (
              <span className="flex items-center gap-1 text-[0.68rem] text-[rgb(var(--accent))]">
                <span className="h-1.5 w-1.5 animate-blink rounded-full bg-[rgb(var(--accent))]" />
                generating
              </span>
            ) : null}
            <div className="ml-auto flex items-center gap-1">
              <button
                onClick={async () => {
                  if (await copyText(output)) toast("Copied to clipboard.");
                }}
                disabled={!output}
                className="rounded-lg p-1.5 text-[rgb(var(--soft))] transition hover:bg-[rgb(var(--ink)/0.07)] hover:text-[rgb(var(--ink))] disabled:opacity-40"
                aria-label="Copy result"
                title="Copy"
              >
                <Icon name="copy" className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() =>
                  downloadText(`${tool.id}-${Date.now()}.md`, output)
                }
                disabled={!output}
                className="rounded-lg p-1.5 text-[rgb(var(--soft))] transition hover:bg-[rgb(var(--ink)/0.07)] hover:text-[rgb(var(--ink))] disabled:opacity-40"
                aria-label="Download result"
                title="Download"
              >
                <Icon name="download" className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={saveToNotes}
                disabled={!output}
                className="rounded-lg p-1.5 text-[rgb(var(--soft))] transition hover:bg-[rgb(var(--ink)/0.07)] hover:text-[rgb(var(--ink))] disabled:opacity-40"
                aria-label="Save to notes"
                title="Save to notes"
              >
                <Icon name="save" className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {output ? (
            <Markdown>{output}</Markdown>
          ) : running ? (
            <div className="space-y-2 pt-1">
              {[90, 76, 84, 60].map((w, i) => (
                <div
                  key={i}
                  className="shimmer h-3 rounded-full"
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={tool.icon}
              title="Nothing generated yet"
              body="Fill in the brief above and run the tool. Results stream in live and you can copy, download or save them."
            />
          )}

          {Array.isArray(meta?.sources) && (meta!.sources as unknown[]).length ? (
            <div className="mt-4 rounded-xl border border-[rgb(var(--line)/0.12)] p-3">
              <p className="mb-1.5 text-[0.66rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
                Sources
              </p>
              <ol className="space-y-1 text-[0.74rem]">
                {(meta!.sources as { title: string; url: string }[]).map((s, i) => (
                  <li key={s.url} className="flex gap-1.5">
                    <span className="text-[rgb(var(--soft))]">[{i + 1}]</span>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[rgb(var(--accent-2))] hover:underline"
                    >
                      {s.title || s.url}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
