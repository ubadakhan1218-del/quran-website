"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/Toast";
import { readError } from "@/lib/sse";

type Doc = { id: string; name: string; mime: string; size: number; createdAt: string };

function prettySize(bytes: number) {
  if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes > 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

export function DocumentStudio() {
  const { toast } = useToast();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteTitle, setPasteTitle] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      const res = await fetch("/api/documents", { cache: "no-store" });
      if (res.ok) setDocs((await res.json()).documents || []);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    load();
  }, []);

  const upload = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setUploading(true);
    setErrors([]);
    try {
      const form = new FormData();
      list.forEach((f) => form.append("files", f));
      const res = await fetch("/api/documents", { method: "POST", body: form });
      if (!res.ok) {
        setErrors([await readError(res)]);
        return;
      }
      const data = await res.json();
      if (data.errors?.length) setErrors(data.errors);
      toast(`${data.documents?.length || 0} document(s) ready.`);
      load();
    } catch {
      setErrors(["Upload failed. Try again."]);
    } finally {
      setUploading(false);
    }
  };

  const addPaste = async () => {
    if (pasteText.trim().length < 30) {
      setErrors(["Paste at least a paragraph of text."]);
      return;
    }
    const file = new File([pasteText], `${pasteTitle.trim() || "pasted-text"}.txt`, {
      type: "text/plain",
    });
    await upload([file]);
    setPasteOpen(false);
    setPasteTitle("");
    setPasteText("");
  };

  const remove = async (id: string) => {
    await fetch(`/api/documents?id=${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          upload(e.dataTransfer.files);
        }}
        className={`glass rounded-2xl border-dashed p-6 text-center transition ${
          dragging ? "border-[rgb(var(--accent)/0.7)] bg-[rgb(var(--accent)/0.06)]" : ""
        }`}
      >
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--accent))]">
          <Icon name={uploading ? "loader-2" : "upload"} className={uploading ? "h-5 w-5 animate-spin" : "h-5 w-5"} />
        </span>
        <p className="font-display text-sm font-semibold">
          {uploading ? "Reading your files…" : "Drop files here"}
        </p>
        <p className="mt-1 text-[0.76rem] text-[rgb(var(--soft))]">
          PDF, TXT, MD, CSV, JSON or HTML · up to 5 files, 12 MB each
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Button
            size="sm"
            variant="soft"
            icon="upload"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            Choose files
          </Button>
          <Button size="sm" variant="ghost" icon="file-text" onClick={() => setPasteOpen((v) => !v)}>
            Paste text instead
          </Button>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.txt,.md,.csv,.json,.html,.htm,.xml,.log,text/*,application/pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) upload(e.target.files);
            e.target.value = "";
          }}
        />

        {pasteOpen ? (
          <div className="mx-auto mt-4 max-w-xl space-y-2 text-left">
            <input
              value={pasteTitle}
              onChange={(e) => setPasteTitle(e.target.value)}
              placeholder="Document name"
              className="input-base"
              aria-label="Document name"
            />
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              rows={5}
              placeholder="Paste the text of a scanned PDF, an article or your notes…"
              className="input-base resize-y"
            />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="ghost" onClick={() => setPasteOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={addPaste} loading={uploading}>
                Add document
              </Button>
            </div>
          </div>
        ) : null}
      </div>

      {errors.length ? (
        <div className="rounded-xl bg-amber-500/10 px-3 py-2 text-[0.75rem] leading-relaxed text-amber-300">
          {errors.map((e) => (
            <p key={e} className="flex items-start gap-1.5">
              <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {e}
            </p>
          ))}
        </div>
      ) : null}

      <div className="glass rounded-2xl p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="font-display text-sm font-semibold">Library</p>
          <span className="text-[0.7rem] text-[rgb(var(--soft))]">{docs.length} documents</span>
        </div>
        {docs.length ? (
          <ul className="divide-y divide-[rgb(var(--line)/0.08)]">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center gap-3 py-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[rgb(var(--ink)/0.06)] text-[rgb(var(--soft))]">
                  <Icon name="file-text" className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.82rem] font-medium">{d.name}</p>
                  <p className="text-[0.68rem] text-[rgb(var(--soft))]">
                    {prettySize(d.size)} · {new Date(d.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Badge>{d.mime.includes("pdf") ? "PDF" : "TEXT"}</Badge>
                <button
                  onClick={() => remove(d.id)}
                  className="rounded p-1.5 text-[rgb(var(--soft))] hover:text-rose-400"
                  aria-label={`Delete ${d.name}`}
                >
                  <Icon name="trash-2" className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon="file-text"
            title="No documents yet"
            body="Upload a PDF or paste text, then summarise, translate or ask it questions below."
          />
        )}
      </div>
    </div>
  );
}
