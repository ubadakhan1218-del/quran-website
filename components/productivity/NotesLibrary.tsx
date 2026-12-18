"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Button, EmptyState } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { timeAgo } from "@/lib/utils";

type Note = {
  id: string;
  title: string;
  content: string;
  tags: string;
  updatedAt: string;
};

export function NotesLibrary() {
  const { toast } = useToast();
  const [notes, setNotes] = useState<Note[]>([]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Note | null>(null);
  const [draft, setDraft] = useState({ title: "", content: "", tags: "" });
  const [creating, setCreating] = useState(false);

  const load = async (q = "") => {
    try {
      const res = await fetch(`/api/notes${q ? `?q=${encodeURIComponent(q)}` : ""}`, {
        cache: "no-store",
      });
      if (res.ok) setNotes((await res.json()).notes || []);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    const t = setTimeout(() => load(query), 250);
    return () => clearTimeout(t);
  }, [query]);

  const save = async () => {
    if (!draft.title.trim() && !draft.content.trim()) return;
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (res.ok) {
      toast("Note saved.");
      setCreating(false);
      setDraft({ title: "", content: "", tags: "" });
      load(query);
    } else {
      toast("Could not save the note.", "error");
    }
  };

  const update = async () => {
    if (!open) return;
    const res = await fetch("/api/notes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: open.id,
        title: open.title,
        content: open.content,
        tags: open.tags,
      }),
    });
    if (res.ok) {
      toast("Note updated.");
      setOpen(null);
      load(query);
    }
  };

  const remove = async (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    await fetch(`/api/notes?id=${id}`, { method: "DELETE" });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[12rem] flex-1">
          <Icon
            name="search"
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[rgb(var(--soft))]"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes"
            className="input-base h-10 pl-8"
            aria-label="Search notes"
          />
        </div>
        <Button onClick={() => setCreating(true)} icon="plus">
          New note
        </Button>
      </div>

      {notes.length ? (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((n) => (
            <div key={n.id} className="glass group flex flex-col rounded-2xl p-3.5">
              <div className="flex items-start gap-1.5">
                <button onClick={() => setOpen(n)} className="min-w-0 flex-1 text-left">
                  <p className="truncate text-[0.84rem] font-semibold">{n.title}</p>
                  <p className="mt-1 line-clamp-3 text-[0.74rem] leading-relaxed text-[rgb(var(--soft))]">
                    {n.content.slice(0, 180)}
                  </p>
                </button>
                <button
                  onClick={() => remove(n.id)}
                  className="rounded p-1 text-[rgb(var(--soft))] opacity-0 transition hover:text-rose-400 group-hover:opacity-100"
                  aria-label={`Delete ${n.title}`}
                >
                  <Icon name="trash-2" className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-auto flex items-center gap-2 pt-2 text-[0.66rem] text-[rgb(var(--soft))]">
                <span>{timeAgo(n.updatedAt)}</span>
                {n.tags ? <span className="chip">{n.tags.split(",")[0]}</span> : null}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="notebook"
          title={query ? "No notes match that search" : "Your notes library is empty"}
          body="Save results from any studio with the save button, or start a note here."
        />
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="New note" wide>
        <div className="space-y-2">
          <input
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            placeholder="Title"
            className="input-base"
            aria-label="Note title"
          />
          <textarea
            value={draft.content}
            onChange={(e) => setDraft({ ...draft, content: e.target.value })}
            rows={10}
            placeholder="Write in markdown…"
            className="input-base resize-y"
            aria-label="Note content"
          />
          <input
            value={draft.tags}
            onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
            placeholder="tags, comma, separated"
            className="input-base"
            aria-label="Tags"
          />
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button onClick={save} icon="save">
              Save note
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!open} onClose={() => setOpen(null)} title="Edit note" wide>
        {open ? (
          <div className="space-y-2">
            <input
              value={open.title}
              onChange={(e) => setOpen({ ...open, title: e.target.value })}
              className="input-base"
              aria-label="Note title"
            />
            <textarea
              value={open.content}
              onChange={(e) => setOpen({ ...open, content: e.target.value })}
              rows={12}
              className="input-base resize-y"
              aria-label="Note content"
            />
            <input
              value={open.tags}
              onChange={(e) => setOpen({ ...open, tags: e.target.value })}
              className="input-base"
              aria-label="Tags"
            />
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="ghost" onClick={() => setOpen(null)}>
                Cancel
              </Button>
              <Button onClick={update} icon="save">
                Save changes
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
