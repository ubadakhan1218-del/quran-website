"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/Toast";
import { useUser } from "@/components/shell/UserProvider";

const PERSONAS = [
  { id: "nova", label: "Nova", text: "Warm, sharp and concise. Explains ideas clearly and keeps answers practical." },
  { id: "sage", label: "Sage", text: "Analytical and precise. Leads with evidence, names assumptions and avoids hype." },
  { id: "muse", label: "Muse", text: "Creative and playful. Offers unexpected angles, metaphors and bold ideas." },
  { id: "coach", label: "Coach", text: "Direct and action-first. Turns every answer into the next concrete step." },
  { id: "tutor", label: "Tutor", text: "Patient and step-by-step. Checks understanding and never skips the why." },
];

type Memory = { id: string; content: string; source: string; createdAt: string };

export function AssistantStudio() {
  const { user, setUser } = useUser();
  const { toast } = useToast();

  const [name, setName] = useState(user.assistantName);
  const [persona, setPersona] = useState(user.assistantPersona);
  const [instructions, setInstructions] = useState(user.assistantInstructions);
  const [memoryEnabled, setMemoryEnabled] = useState(user.memoryEnabled);
  const [saving, setSaving] = useState(false);

  const [memories, setMemories] = useState<Memory[]>([]);
  const [newMemory, setNewMemory] = useState("");

  const loadMemories = async () => {
    try {
      const res = await fetch("/api/memory", { cache: "no-store" });
      if (res.ok) setMemories((await res.json()).memories || []);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    loadMemories();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assistantName: name,
          assistantPersona: persona,
          assistantInstructions: instructions,
          memoryEnabled,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser({
          assistantName: data.user.assistantName,
          assistantPersona: data.user.assistantPersona,
          assistantInstructions: data.user.assistantInstructions,
          memoryEnabled: data.user.memoryEnabled,
        });
        toast("Assistant updated.");
      } else {
        toast("Could not save those settings.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const addMemory = async () => {
    if (newMemory.trim().length < 3) return;
    const res = await fetch("/api/memory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newMemory }),
    });
    if (res.ok) {
      setNewMemory("");
      loadMemories();
      toast("Memory saved.");
    } else {
      toast("Could not save that memory.", "error");
    }
  };

  const removeMemory = async (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
    await fetch(`/api/memory?id=${id}`, { method: "DELETE" });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-4">
        <div className="glass rounded-2xl p-4">
          <p className="mb-3 font-display text-sm font-semibold">Identity</p>
          <label className="block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Assistant name
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              className="input-base"
              placeholder="Nova"
            />
          </label>

          <p className="mb-1.5 mt-4 text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
            Personality preset
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPersona(p.text)}
                className={`rounded-full border px-2.5 py-1 text-[0.72rem] font-semibold transition ${
                  persona === p.text
                    ? "border-[rgb(var(--accent)/0.55)] bg-[rgb(var(--accent)/0.16)] text-[rgb(var(--accent))]"
                    : "border-[rgb(var(--line)/0.14)] text-[rgb(var(--soft))] hover:text-[rgb(var(--ink))]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <label className="mt-3 block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Personality & response style
            </span>
            <textarea
              value={persona}
              onChange={(e) => setPersona(e.target.value)}
              rows={3}
              maxLength={4000}
              className="input-base resize-y"
            />
          </label>

          <label className="mt-3 block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Standing instructions
            </span>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              maxLength={4000}
              placeholder="Always answer in British English. Never use em dashes. Ask one clarifying question when the request is vague."
              className="input-base resize-y"
            />
          </label>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-[rgb(var(--line)/0.12)] px-3 py-2.5">
            <div>
              <p className="text-[0.82rem] font-semibold">Long-term memory</p>
              <p className="text-[0.7rem] text-[rgb(var(--soft))]">
                When on, saved memories are given to the assistant in every chat.
              </p>
            </div>
            <button
              onClick={() => setMemoryEnabled((v) => !v)}
              role="switch"
              aria-checked={memoryEnabled}
              aria-label="Toggle memory"
              className={`relative h-6 w-11 rounded-full transition ${
                memoryEnabled ? "accent-fill" : "bg-[rgb(var(--ink)/0.15)]"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                  memoryEnabled ? "left-[1.4rem]" : "left-0.5"
                }`}
              />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <Button onClick={save} loading={saving} icon="save">
              Save assistant
            </Button>
            <Link
              href="/chat"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[rgb(var(--line)/0.16)] px-3 text-[0.8rem] font-semibold"
            >
              <Icon name="messages-square" className="h-3.5 w-3.5" />
              Try it in chat
            </Link>
          </div>
        </div>

        <div className="glass rounded-2xl p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-display text-sm font-semibold">Memory</p>
            <Badge tone={memoryEnabled ? "success" : "warn"}>
              {memoryEnabled ? "active" : "paused"}
            </Badge>
          </div>
          <div className="flex gap-2">
            <input
              value={newMemory}
              onChange={(e) => setNewMemory(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addMemory()}
              placeholder="Add something worth remembering…"
              className="input-base"
              aria-label="New memory"
            />
            <Button onClick={addMemory} icon="plus">
              Add
            </Button>
          </div>
          {memories.length ? (
            <ul className="mt-3 space-y-1.5">
              {memories.map((m) => (
                <li
                  key={m.id}
                  className="group flex items-start gap-2 rounded-lg bg-[rgb(var(--ink)/0.04)] px-2.5 py-1.5"
                >
                  <Icon name="sparkles" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[rgb(var(--accent))]" />
                  <span className="min-w-0 flex-1 text-[0.78rem] leading-relaxed">{m.content}</span>
                  <button
                    onClick={() => removeMemory(m.id)}
                    className="rounded p-0.5 text-[rgb(var(--soft))] opacity-0 transition hover:text-rose-400 group-hover:opacity-100"
                    aria-label="Delete memory"
                  >
                    <Icon name="trash-2" className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[0.76rem] text-[rgb(var(--soft))]">
              Nothing remembered yet. In chat, start a message with “remember…” to save it
              automatically.
            </p>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="glass rounded-2xl p-4">
          <p className="mb-3 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-[rgb(var(--accent))]">
            Preview
          </p>
          <div className="flex items-start gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl accent-fill text-white">
              <Icon name="bot" className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[0.85rem] font-semibold">Hi, I'm {name || "your assistant"}.</p>
              <p className="mt-1 text-[0.78rem] leading-relaxed text-[rgb(var(--soft))]">{persona}</p>
              {instructions ? (
                <p className="mt-2 rounded-lg bg-[rgb(var(--ink)/0.05)] px-2 py-1.5 text-[0.7rem] italic text-[rgb(var(--soft))]">
                  “{instructions}”
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-4">
          <p className="font-display text-sm font-semibold">How memory works</p>
          <ul className="mt-2 space-y-1.5 text-[0.76rem] leading-relaxed text-[rgb(var(--soft))]">
            <li className="flex gap-1.5">
              <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              Memories are stored per account and injected into the system prompt.
            </li>
            <li className="flex gap-1.5">
              <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              Turning memory off keeps the data but stops using it.
            </li>
            <li className="flex gap-1.5">
              <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              Delete any memory instantly — nothing is retained elsewhere.
            </li>
          </ul>
        </div>

        {!memories.length ? (
          <EmptyState
            icon="bot"
            title="No memory yet"
            body="A good assistant remembers the small things: your timezone, your tone, your constraints."
          />
        ) : null}
      </div>
    </div>
  );
}
