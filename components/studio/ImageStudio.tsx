"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, EmptyState } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useUser } from "@/components/shell/UserProvider";
import { readError } from "@/lib/sse";

type ImageRow = { id: string; prompt: string; style: string; createdAt: string; url: string };

const STYLES = [
  { id: "cinematic", label: "Cinematic" },
  { id: "editorial", label: "Editorial photo" },
  { id: "render3d", label: "3D render" },
  { id: "illustration", label: "Illustration" },
  { id: "watercolour", label: "Watercolour" },
  { id: "neon", label: "Neon cyberpunk" },
  { id: "minimal", label: "Minimal" },
  { id: "poster", label: "Poster" },
];

const SIZES = [
  { id: "1024x1024", label: "Square 1:1" },
  { id: "1536x1024", label: "Landscape 3:2" },
  { id: "1024x1536", label: "Portrait 2:3" },
];

export function ImageStudio({ aiReady }: { aiReady: boolean }) {
  const { refresh } = useUser();
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("cinematic");
  const [size, setSize] = useState("1024x1024");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [current, setCurrent] = useState<ImageRow | null>(null);
  const [gallery, setGallery] = useState<ImageRow[]>([]);
  const [preview, setPreview] = useState<ImageRow | null>(null);

  const loadGallery = async () => {
    try {
      const res = await fetch("/api/images", { cache: "no-store" });
      if (res.ok) setGallery((await res.json()).images || []);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const generate = async () => {
    if (prompt.trim().length < 3) {
      setError("Describe the image you want.");
      return;
    }
    setLoading(true);
    setError("");
    setCurrent(null);
    try {
      const res = await fetch("/api/ai/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style, size }),
      });
      if (!res.ok) {
        setError(await readError(res));
        return;
      }
      const data = await res.json();
      setCurrent(data.image);
      loadGallery();
      refresh();
      toast("Image generated.");
    } catch {
      setError("The image request failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string) => {
    await fetch(`/api/images?id=${id}`, { method: "DELETE" });
    if (current?.id === id) setCurrent(null);
    loadGallery();
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_15rem]">
          <label className="block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Prompt
            </span>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              placeholder="A glass observatory floating above a turquoise ocean at dawn, astronauts reading inside"
              className="input-base resize-y"
            />
          </label>
          <div className="space-y-2">
            <label className="block">
              <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
                Style
              </span>
              <select value={style} onChange={(e) => setStyle(e.target.value)} className="input-base">
                {STYLES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
                Aspect
              </span>
              <select value={size} onChange={(e) => setSize(e.target.value)} className="input-base">
                {SIZES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {error ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-rose-500/10 px-3 py-2 text-[0.75rem] text-rose-300">
            <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        ) : null}

        <div className="mt-3 flex items-center gap-2">
          <Button onClick={generate} loading={loading} icon="image" disabled={!aiReady}>
            Generate image
          </Button>
          <span className="text-[0.7rem] text-[rgb(var(--soft))]">
            Images usually take 15–45 seconds.
          </span>
        </div>
      </div>

      <div className="glass rounded-2xl p-4">
        {loading ? (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[rgb(var(--line)/0.16)]">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl accent-fill text-white">
              <Icon name="loader-2" className="h-6 w-6 animate-spin" />
            </span>
            <p className="text-[0.8rem] text-[rgb(var(--soft))]">Painting your image…</p>
          </div>
        ) : current ? (
          <div>
            <div className="relative overflow-hidden rounded-xl border border-[rgb(var(--line)/0.12)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={current.url} alt={current.prompt} className="w-full object-cover" />
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <Badge tone="accent">{STYLES.find((s) => s.id === current.style)?.label}</Badge>
              <p className="min-w-0 flex-1 truncate text-[0.75rem] text-[rgb(var(--soft))]">
                {current.prompt}
              </p>
              <a
                href={current.url}
                download={`nexus-${current.id}.png`}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[rgb(var(--line)/0.16)] px-2.5 text-[0.72rem] font-semibold transition hover:border-[rgb(var(--accent)/0.5)]"
              >
                <Icon name="download" className="h-3.5 w-3.5" />
                Download
              </a>
              <button
                onClick={() => remove(current.id)}
                className="rounded-lg p-1.5 text-[rgb(var(--soft))] hover:text-rose-400"
                aria-label="Delete image"
              >
                <Icon name="trash-2" className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <EmptyState
            icon="image"
            title="Your canvas is empty"
            body="Describe an image above. Everything you generate is saved to your private gallery."
          />
        )}
      </div>

      <div className="glass rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-display text-sm font-semibold">Gallery</p>
          <span className="text-[0.7rem] text-[rgb(var(--soft))]">{gallery.length} saved</span>
        </div>
        {gallery.length ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {gallery.map((img) => (
              <button
                key={img.id}
                onClick={() => setPreview(img)}
                className="group relative aspect-square overflow-hidden rounded-xl border border-[rgb(var(--line)/0.12)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={img.prompt}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-left text-[0.62rem] text-white opacity-0 transition group-hover:opacity-100">
                  {img.prompt.slice(0, 70)}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="py-6 text-center text-[0.78rem] text-[rgb(var(--soft))]">
            Generated images will appear here.
          </p>
        )}
      </div>

      <Modal open={!!preview} onClose={() => setPreview(null)} title="Image" wide>
        {preview ? (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview.url} alt={preview.prompt} className="w-full rounded-xl" />
            <p className="text-[0.8rem] leading-relaxed text-[rgb(var(--soft))]">{preview.prompt}</p>
            <div className="flex gap-2">
              <a
                href={preview.url}
                download={`nexus-${preview.id}.png`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg accent-fill px-3 text-[0.76rem] font-semibold text-white"
              >
                <Icon name="download" className="h-3.5 w-3.5" />
                Download
              </a>
              <button
                onClick={() => {
                  remove(preview.id);
                  setPreview(null);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 text-[0.76rem] font-semibold text-rose-300"
              >
                <Icon name="trash-2" className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
