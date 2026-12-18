"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, EmptyState } from "@/components/ui/primitives";
import { Markdown } from "@/components/ui/Markdown";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useUser } from "@/components/shell/UserProvider";
import { consumeSse, readError } from "@/lib/sse";
import { cn, copyText, downloadText, timeAgo } from "@/lib/utils";

type ConversationRow = {
  id: string;
  title: string;
  folder: string;
  pinned: boolean;
  updatedAt: string;
  messageCount: number;
  preview: string;
};

type Row = {
  id: string;
  role: string;
  content: string;
  model?: string | null;
  createdAt: string;
};

type ModelOption = { id: string; label: string; blurb: string; minPlan: string };

const PERSONALITIES = [
  { id: "Nova", label: "Nova", blurb: "Balanced and warm" },
  { id: "Sage", label: "Sage", blurb: "Analytical and precise" },
  { id: "Muse", label: "Muse", blurb: "Creative and playful" },
  { id: "Coach", label: "Coach", blurb: "Direct and action-first" },
  { id: "Tutor", label: "Tutor", blurb: "Patient and step-by-step" },
];

const STARTERS = [
  "Help me plan a launch in 3 weeks",
  "Explain quantum entanglement like I'm curious, not a physicist",
  "Turn my messy notes into a clear brief",
  "What should I build this weekend?",
];

export function ChatWorkspace({
  models,
  aiReady,
}: {
  models: ModelOption[];
  aiReady: boolean;
}) {
  const params = useSearchParams();
  const { user, refresh } = useUser();
  const { toast } = useToast();

  const [conversations, setConversations] = useState<ConversationRow[]>([]);
  const [folders, setFolders] = useState<string[]>(["All"]);
  const [folder, setFolder] = useState("All");
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [title, setTitle] = useState("New conversation");
  const [rows, setRows] = useState<Row[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [error, setError] = useState("");
  const [model, setModel] = useState(models[0]?.id || "fast");
  const [personality, setPersonality] = useState("Nova");
  const [railOpen, setRailOpen] = useState(false);
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const [rename, setRename] = useState<{ id: string; title: string } | null>(null);
  const [deleting, setDeleting] = useState<ConversationRow | null>(null);
  const [metaLabel, setMetaLabel] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const bootstrapped = useRef(false);

  const loadList = useCallback(
    async (q = search, f = folder) => {
      const url = new URL("/api/conversations", window.location.origin);
      if (q.trim()) url.searchParams.set("q", q.trim());
      if (f && f !== "All") url.searchParams.set("folder", f);
      try {
        const res = await fetch(url.toString(), { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        setConversations(data.conversations || []);
        setFolders(data.folders || ["All"]);
      } catch {
        /* ignore */
      }
    },
    [search, folder],
  );

  const openConversation = useCallback(async (id: string) => {
    setError("");
    setStreamText("");
    try {
      const res = await fetch(`/api/conversations/${id}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setActiveId(id);
      setTitle(data.conversation.title);
      setModel(data.conversation.model || "fast");
      setPersonality(data.conversation.personality || "Nova");
      setRows(data.messages || []);
      setRailOpen(false);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    loadList();
    const initial = params.get("c");
    if (initial) openConversation(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(() => loadList(), 280);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, folder]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: streaming ? "auto" : "smooth" });
  }, [rows, streamText, streaming]);

  const send = async (
    text: string,
    opts: { regenerate?: boolean; editMessageId?: string } = {},
  ) => {
    if (streaming) return;
    const message = text.trim();
    if (!message && !opts.regenerate) return;
    if (!aiReady) {
      setError("The AI engine is not connected yet — add an API key in Secrets.");
      return;
    }

    setError("");
    setStreaming(true);
    setStreamText("");
    setMetaLabel("");
    setEditing(null);

    if (message && !opts.editMessageId) {
      setRows((prev) => [
        ...prev,
        { id: `local-${Date.now()}`, role: "user", content: message, createdAt: new Date().toISOString() },
      ]);
    }
    if (opts.regenerate) {
      setRows((prev) => {
        const next = [...prev];
        if (next[next.length - 1]?.role === "assistant") next.pop();
        return next;
      });
    }
    setInput("");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeId || undefined,
          message: message || undefined,
          model,
          personality,
          regenerate: opts.regenerate,
          editMessageId: opts.editMessageId,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        setError(await readError(res));
        setStreaming(false);
        return;
      }

      let full = "";
      await consumeSse(res, {
        onMeta: (m) => {
          if (m.conversationId && !activeId) setActiveId(String(m.conversationId));
          if (m.modelLabel) setMetaLabel(String(m.modelLabel));
        },
        onDelta: (t) => {
          full += t;
          setStreamText(full);
        },
        onError: (m) => setError(m),
        onDone: () => {
          setStreamText("");
          setRows((prev) => [
            ...prev,
            {
              id: `done-${Date.now()}`,
              role: "assistant",
              content: full,
              createdAt: new Date().toISOString(),
            },
          ]);
        },
      });
      refresh();
      loadList();
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError("The connection dropped mid-answer. Try again.");
      } else if (streamText) {
        setRows((prev) => [
          ...prev,
          {
            id: `stopped-${Date.now()}`,
            role: "assistant",
            content: `${streamText}\n\n_(stopped)_`,
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
      setStreamText("");
    }
  };

  const stop = () => abortRef.current?.abort();

  const newChat = () => {
    abortRef.current?.abort();
    setActiveId(null);
    setTitle("New conversation");
    setRows([]);
    setStreamText("");
    setError("");
    setRailOpen(false);
    inputRef.current?.focus();
  };

  const patchConversation = async (id: string, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/conversations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) loadList();
    return res.ok;
  };

  const removeConversation = async (id: string) => {
    const res = await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Conversation deleted.");
      if (activeId === id) newChat();
      loadList();
    } else {
      toast("Could not delete that conversation.", "error");
    }
  };

  const grouped = useMemo(() => {
    const pinned = conversations.filter((c) => c.pinned);
    const rest = conversations.filter((c) => !c.pinned);
    return { pinned, rest };
  }, [conversations]);

  const rail = (
    <div className="flex h-full w-72 shrink-0 flex-col gap-2 border-r border-[rgb(var(--line)/0.1)] bg-[rgb(var(--surface)/0.3)] p-3">
      <Button onClick={newChat} icon="plus" className="w-full">
        New chat
      </Button>
      <div className="relative">
        <Icon name="search" className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[rgb(var(--soft))]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search chats"
          className="input-base h-9 pl-8 text-[0.78rem]"
          aria-label="Search conversations"
        />
      </div>
      <div className="flex flex-wrap gap-1">
        {folders.slice(0, 6).map((f) => (
          <button
            key={f}
            onClick={() => setFolder(f)}
            className={cn(
              "rounded-full border px-2 py-0.5 text-[0.66rem] font-semibold transition",
              folder === f
                ? "border-[rgb(var(--accent)/0.5)] bg-[rgb(var(--accent)/0.16)] text-[rgb(var(--accent))]"
                : "border-[rgb(var(--line)/0.14)] text-[rgb(var(--soft))] hover:text-[rgb(var(--ink))]",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
        {grouped.pinned.length ? (
          <div>
            <p className="mb-1 px-1 text-[0.6rem] font-semibold uppercase tracking-wider text-[rgb(var(--soft)/0.7)]">
              Pinned
            </p>
            {grouped.pinned.map((c) => (
              <ConversationItem
                key={c.id}
                conversation={c}
                active={activeId === c.id}
                onOpen={() => openConversation(c.id)}
                onPin={() => patchConversation(c.id, { pinned: false })}
                onRename={() => setRename({ id: c.id, title: c.title })}
                onDelete={() => setDeleting(c)}
              />
            ))}
          </div>
        ) : null}
        <div>
          {grouped.pinned.length ? (
            <p className="mb-1 px-1 text-[0.6rem] font-semibold uppercase tracking-wider text-[rgb(var(--soft)/0.7)]">
              All chats
            </p>
          ) : null}
          {grouped.rest.map((c) => (
            <ConversationItem
              key={c.id}
              conversation={c}
              active={activeId === c.id}
              onOpen={() => openConversation(c.id)}
              onPin={() => patchConversation(c.id, { pinned: true })}
              onRename={() => setRename({ id: c.id, title: c.title })}
              onDelete={() => setDeleting(c)}
            />
          ))}
          {!conversations.length ? (
            <p className="px-1 py-4 text-[0.72rem] leading-relaxed text-[rgb(var(--soft))]">
              {search ? "No chats match that search." : "No conversations yet. Start one above."}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] overflow-hidden">
      <div className="hidden md:flex">{rail}</div>

      {railOpen ? (
        <div className="fixed inset-0 z-[70] flex md:hidden">
          <button className="absolute inset-0 bg-black/60" onClick={() => setRailOpen(false)} aria-label="Close" />
          <div className="relative z-10 h-full bg-[rgb(var(--page))]">{rail}</div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-[rgb(var(--line)/0.1)] px-3 py-2.5">
          <button
            onClick={() => setRailOpen(true)}
            className="rounded-lg p-1.5 text-[rgb(var(--soft))] hover:bg-[rgb(var(--ink)/0.07)] md:hidden"
            aria-label="Open conversations"
          >
            <Icon name="menu" className="h-4 w-4" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[0.88rem] font-semibold">{title}</p>
            <p className="flex items-center gap-1.5 text-[0.66rem] text-[rgb(var(--soft))]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {PERSONALITIES.find((p) => p.id === personality)?.label || personality} ·{" "}
              {models.find((m) => m.id === model)?.label || model}
            </p>
          </div>
          {activeId ? (
            <a
              href={`/api/conversations/${activeId}/export`}
              className="rounded-lg p-2 text-[rgb(var(--soft))] transition hover:bg-[rgb(var(--ink)/0.07)] hover:text-[rgb(var(--ink))]"
              aria-label="Export conversation"
              title="Export as markdown"
            >
              <Icon name="download" className="h-4 w-4" />
            </a>
          ) : null}
          <button
            onClick={() => {
              if (rows.length) downloadText(`${title}.md`, rows.map((r) => `## ${r.role}\n\n${r.content}`).join("\n\n"));
            }}
            className="rounded-lg p-2 text-[rgb(var(--soft))] transition hover:bg-[rgb(var(--ink)/0.07)] hover:text-[rgb(var(--ink))]"
            aria-label="Download chat"
            title="Download"
          >
            <Icon name="save" className="h-4 w-4" />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-4 sm:px-6">
          <div className="mx-auto w-full max-w-3xl space-y-4">
            {!rows.length && !streamText ? (
              <div className="pt-6">
                <div className="mb-6 text-center">
                  <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl accent-fill text-white shadow-glow">
                    <Icon name="sparkles" className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-xl font-semibold tracking-tight">
                    What are we making, {user.name.split(" ")[0]}?
                  </h2>
                  <p className="mt-1 text-[0.82rem] text-[rgb(var(--soft))]">
                    Ask anything. Say “remember…” and it stays in your memory.
                  </p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {STARTERS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="glass rounded-xl px-3 py-2.5 text-left text-[0.8rem] text-[rgb(var(--soft))] transition hover:border-[rgb(var(--accent)/0.4)] hover:text-[rgb(var(--ink))]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {rows.map((m) => (
              <div
                key={m.id}
                className={cn("flex gap-2.5", m.role === "user" ? "justify-end" : "justify-start")}
              >
                {m.role !== "user" ? (
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg accent-fill text-white">
                    <Icon name="sparkles" className="h-3.5 w-3.5" />
                  </span>
                ) : null}
                <div
                  className={cn(
                    "group relative max-w-[85%] rounded-2xl px-3.5 py-2.5",
                    m.role === "user"
                      ? "bg-[rgb(var(--accent)/0.16)] text-[rgb(var(--ink))]"
                      : "glass",
                  )}
                >
                  {editing?.id === m.id ? (
                    <div className="space-y-2">
                      <textarea
                        value={editing.text}
                        onChange={(e) => setEditing({ ...editing, text: e.target.value })}
                        rows={4}
                        className="input-base w-full"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            send(editing.text, { editMessageId: m.id });
                          }}
                        >
                          Save & regenerate
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : m.role === "user" ? (
                    <p className="whitespace-pre-wrap text-[0.88rem] leading-relaxed">{m.content}</p>
                  ) : (
                    <Markdown>{m.content}</Markdown>
                  )}

                  {editing?.id !== m.id ? (
                    <div
                      className={cn(
                        "mt-1.5 flex items-center gap-1 opacity-0 transition group-hover:opacity-100",
                        m.role === "user" ? "justify-end" : "",
                      )}
                    >
                      <button
                        onClick={async () => {
                          if (await copyText(m.content)) toast("Copied.");
                        }}
                        className="rounded p-1 text-[rgb(var(--soft))] hover:text-[rgb(var(--ink))]"
                        aria-label="Copy message"
                      >
                        <Icon name="copy" className="h-3 w-3" />
                      </button>
                      {m.role === "user" ? (
                        <button
                          onClick={() => setEditing({ id: m.id, text: m.content })}
                          className="rounded p-1 text-[rgb(var(--soft))] hover:text-[rgb(var(--ink))]"
                          aria-label="Edit message"
                        >
                          <Icon name="edit-3" className="h-3 w-3" />
                        </button>
                      ) : (
                        <button
                          onClick={() => send("", { regenerate: true })}
                          className="rounded p-1 text-[rgb(var(--soft))] hover:text-[rgb(var(--ink))]"
                          aria-label="Regenerate answer"
                        >
                          <Icon name="refresh-cw" className="h-3 w-3" />
                        </button>
                      )}
                      <span className="ml-1 text-[0.6rem] text-[rgb(var(--soft)/0.7)]">
                        {timeAgo(m.createdAt)}
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}

            {streaming ? (
              <div className="flex gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg accent-fill text-white">
                  <Icon name="sparkles" className="h-3.5 w-3.5" />
                </span>
                <div className="glass max-w-[85%] rounded-2xl px-3.5 py-2.5">
                  {streamText ? (
                    <Markdown>{streamText}</Markdown>
                  ) : (
                    <div className="flex items-center gap-1.5 py-1">
                      <span className="h-1.5 w-1.5 animate-blink rounded-full bg-[rgb(var(--accent))]" />
                      <span className="h-1.5 w-1.5 animate-blink rounded-full bg-[rgb(var(--accent))] [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-blink rounded-full bg-[rgb(var(--accent))] [animation-delay:300ms]" />
                    </div>
                  )}
                </div>
              </div>
            ) : null}

            {error ? (
              <p className="flex items-start gap-1.5 rounded-xl bg-rose-500/10 px-3 py-2 text-[0.78rem] text-rose-300">
                <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            ) : null}
          </div>
        </div>

        <div className="border-t border-[rgb(var(--line)/0.1)] bg-[rgb(var(--page)/0.5)] px-3 py-3 sm:px-6">
          <div className="mx-auto w-full max-w-3xl">
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="rounded-lg border border-[rgb(var(--line)/0.14)] bg-transparent px-2 py-1 text-[0.7rem] font-medium text-[rgb(var(--soft))]"
                aria-label="Model"
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
              <select
                value={personality}
                onChange={(e) => setPersonality(e.target.value)}
                className="rounded-lg border border-[rgb(var(--line)/0.14)] bg-transparent px-2 py-1 text-[0.7rem] font-medium text-[rgb(var(--soft))]"
                aria-label="Personality"
              >
                {PERSONALITIES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} — {p.blurb}
                  </option>
                ))}
              </select>
              {metaLabel ? <Badge tone="accent">{metaLabel}</Badge> : null}
              <span className="ml-auto text-[0.66rem] text-[rgb(var(--soft))]">
                Enter to send · Shift+Enter for a new line
              </span>
            </div>

            <div className="glass flex items-end gap-2 rounded-2xl p-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                rows={1}
                placeholder={aiReady ? "Ask anything…" : "AI engine not connected"}
                className="max-h-40 min-h-[2.5rem] flex-1 resize-none bg-transparent px-2 py-2 text-[0.88rem] outline-none placeholder:text-[rgb(var(--soft)/0.7)]"
                aria-label="Message"
              />
              {streaming ? (
                <Button variant="soft" onClick={stop} icon="square" aria-label="Stop generating">
                  Stop
                </Button>
              ) : (
                <Button
                  onClick={() => send(input)}
                  icon="send"
                  disabled={!input.trim() || !aiReady}
                  aria-label="Send message"
                >
                  Send
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal open={!!rename} onClose={() => setRename(null)} title="Rename conversation">
        {rename ? (
          <div className="space-y-3">
            <input
              value={rename.title}
              onChange={(e) => setRename({ ...rename, title: e.target.value })}
              className="input-base"
              aria-label="Conversation title"
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setRename(null)}>
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  if (rename) {
                    await patchConversation(rename.id, { title: rename.title });
                    if (activeId === rename.id) setTitle(rename.title);
                    setRename(null);
                  }
                }}
              >
                Save
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete conversation?"
        body={`“${deleting?.title || ""}” and its messages will be permanently removed.`}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && removeConversation(deleting.id)}
      />
    </div>
  );
}

function ConversationItem({
  conversation,
  active,
  onOpen,
  onPin,
  onRename,
  onDelete,
}: {
  conversation: ConversationRow;
  active: boolean;
  onOpen: () => void;
  onPin: () => void;
  onRename: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className={cn(
        "group mb-0.5 flex items-center gap-1 rounded-lg px-1.5 transition",
        active ? "bg-[rgb(var(--accent)/0.14)]" : "hover:bg-[rgb(var(--ink)/0.06)]",
      )}
    >
      <button onClick={onOpen} className="min-w-0 flex-1 py-1.5 text-left">
        <span className="block truncate text-[0.78rem] font-medium">{conversation.title}</span>
        <span className="block truncate text-[0.64rem] text-[rgb(var(--soft))]">
          {conversation.messageCount} msgs · {timeAgo(conversation.updatedAt)}
        </span>
      </button>
      <div className="flex shrink-0 items-center opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
        <button onClick={onPin} className="rounded p-1 text-[rgb(var(--soft))] hover:text-[rgb(var(--ink))]" aria-label="Pin">
          <Icon name="pin" className="h-3 w-3" />
        </button>
        <button onClick={onRename} className="rounded p-1 text-[rgb(var(--soft))] hover:text-[rgb(var(--ink))]" aria-label="Rename">
          <Icon name="edit-3" className="h-3 w-3" />
        </button>
        <button onClick={onDelete} className="rounded p-1 text-[rgb(var(--soft))] hover:text-rose-400" aria-label="Delete">
          <Icon name="trash-2" className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
