"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Button, EmptyState } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import {
  ARABIC_FONT,
  parseVerseKey,
  SURAH_BY_NUMBER,
  SURAHS,
  verseKey,
  type QuranVerse,
} from "@/lib/quran";

const BOOKMARK_KEY = "nexus-quran-bookmarks";
const NOTES_KEY = "nexus-quran-notes";

function TogglePill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3.5 py-2 text-[0.78rem] font-semibold transition-all duration-200",
        active
          ? "accent-fill border-transparent text-white shadow-[0_12px_26px_-14px_rgb(var(--accent)/0.9)]"
          : "border-[rgb(var(--line)/0.16)] bg-[rgb(var(--surface)/0.35)] text-[rgb(var(--soft))] hover:text-[rgb(var(--ink))]",
      )}
    >
      {children}
    </button>
  );
}

export function QuranStudio() {
  const [surahNumber, setSurahNumber] = useState(114);
  const [surahInput, setSurahInput] = useState("114");
  const [verses, setVerses] = useState<QuranVerse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [showTranslation, setShowTranslation] = useState(true);
  const [autoPlayNext, setAutoPlayNext] = useState(true);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [playing, setPlaying] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [surahQuery, setSurahQuery] = useState("");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const requestId = useRef(0);
  const pendingScroll = useRef<number | null>(null);
  const forceContinuous = useRef(false);

  const info = SURAH_BY_NUMBER[surahNumber] ?? SURAHS[SURAHS.length - 1];

  // Restore saved bookmarks and notes from the browser.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || "[]");
      if (Array.isArray(saved)) setBookmarks(saved.filter((k) => typeof k === "string"));
      const savedNotes = JSON.parse(localStorage.getItem(NOTES_KEY) || "{}");
      if (savedNotes && typeof savedNotes === "object") setNotes(savedNotes);
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  // Load the selected surah (Arabic text, translation and audio).
  useEffect(() => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    setPlaying(null);
    setPaused(false);
    audioRef.current?.pause();

    fetch(`/api/quran/${surahNumber}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Could not load this surah.");
        return data as { verses: QuranVerse[] };
      })
      .then((data) => {
        if (id !== requestId.current) return;
        setVerses(Array.isArray(data.verses) ? data.verses : []);
      })
      .catch((e) => {
        if (id !== requestId.current) return;
        setVerses([]);
        setError(e instanceof Error ? e.message : "Could not load this surah.");
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
  }, [surahNumber, reloadKey]);

  // Scroll to a bookmark after its surah has finished loading.
  useEffect(() => {
    if (loading || pendingScroll.current == null) return;
    const verse = pendingScroll.current;
    pendingScroll.current = null;
    const t = setTimeout(() => {
      document
        .getElementById(`quran-verse-${verse}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
    return () => clearTimeout(t);
  }, [loading, verses]);

  const selectSurah = useCallback((n: number) => {
    const clamped = Math.min(114, Math.max(1, Math.round(n)));
    setSurahNumber(clamped);
    setSurahInput(String(clamped));
    setQuery("");
    setModalOpen(false);
  }, []);

  const commitSurahInput = () => {
    const n = Number(surahInput);
    if (Number.isInteger(n) && n >= 1 && n <= 114) {
      if (n !== surahNumber) selectSurah(n);
    } else {
      setSurahInput(String(surahNumber));
    }
  };

  const playVerse = useCallback(
    (num: number) => {
      const verse = verses.find((v) => v.numberInSurah === num);
      const el = audioRef.current;
      if (!verse?.audio || !el) return;
      if (playing === num) {
        if (el.paused) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
        return;
      }
      el.src = verse.audio;
      el.play().catch(() => setPlaying(null));
      setPlaying(num);
    },
    [verses, playing],
  );

  const startPlayback = (num: number, continuous: boolean) => {
    forceContinuous.current = continuous;
    playVerse(num);
  };

  const onEnded = () => {
    if (playing == null) return;
    if (!forceContinuous.current && !autoPlayNext) {
      setPlaying(null);
      return;
    }
    const idx = verses.findIndex((v) => v.numberInSurah === playing);
    const next = idx >= 0 ? verses[idx + 1] : undefined;
    if (next) {
      const el = audioRef.current;
      if (el && next.audio) {
        el.src = next.audio;
        el.play().catch(() => setPlaying(null));
        setPlaying(next.numberInSurah);
      }
    } else {
      setPlaying(null);
    }
  };

  const toggleBookmark = (key: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      try {
        localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  };

  const setNote = (key: string, value: string) => {
    setNotes((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(NOTES_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  };

  const jumpToBookmark = (key: string) => {
    const { surah, verse } = parseVerseKey(key);
    if (surah === surahNumber) {
      setQuery("");
      setTimeout(() => {
        document
          .getElementById(`quran-verse-${verse}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 60);
    } else {
      pendingScroll.current = verse;
      selectSurah(surah);
    }
  };

  const filteredVerses = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return verses;
    return verses.filter(
      (v) =>
        v.arabic.toLowerCase().includes(q) ||
        v.translation.toLowerCase().includes(q) ||
        String(v.numberInSurah).includes(q),
    );
  }, [verses, query]);

  const sortedBookmarks = useMemo(
    () =>
      [...bookmarks].sort((a, b) => {
        const x = parseVerseKey(a);
        const y = parseVerseKey(b);
        return x.surah - y.surah || x.verse - y.verse;
      }),
    [bookmarks],
  );

  const filteredSurahs = useMemo(() => {
    const q = surahQuery.trim().toLowerCase();
    if (!q) return SURAHS;
    return SURAHS.filter(
      (s) =>
        String(s.number).includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.meaning.toLowerCase().includes(q) ||
        s.ar.includes(q),
    );
  }, [surahQuery]);

  return (
    <div className="space-y-4">
      {/* Hero */}
      <section className="glass relative overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[rgb(var(--accent)/0.18)] blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div className="min-w-0">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--accent))]">
              Surah {info.number} of 114
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Surah {info.name}
            </h2>
            <p
              lang="ar"
              dir="rtl"
              className="mt-2 text-3xl leading-snug text-[rgb(var(--ink))] sm:text-4xl"
              style={{ fontFamily: ARABIC_FONT }}
            >
              {info.ar}
            </p>
            <p className="mt-2 text-[0.82rem] text-[rgb(var(--soft))]">
              {info.meaning} · {info.verses} verses · Reciter: Maher Al Muaiqly
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              icon="play"
              onClick={() => verses[0] && startPlayback(verses[0].numberInSurah, true)}
              disabled={loading || !verses.length}
            >
              Play Full Surah
            </Button>
            <Button
              variant="outline"
              icon="volume-2"
              onClick={() => verses[0] && startPlayback(verses[0].numberInSurah, false)}
              disabled={loading || !verses.length}
            >
              Play Verse by Verse
            </Button>
          </div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[220px_minmax(0,1fr)_230px]">
        {/* Controls */}
        <aside className="glass h-fit rounded-2xl p-4 xl:sticky xl:top-4">
          <h3 className="mb-3 font-display text-sm font-semibold">Chapter</h3>
          <label
            htmlFor="surahNum"
            className="mb-1.5 block text-[0.72rem] font-medium text-[rgb(var(--soft))]"
          >
            Surah number (1–114)
          </label>
          <input
            id="surahNum"
            type="number"
            min={1}
            max={114}
            value={surahInput}
            onChange={(e) => setSurahInput(e.target.value)}
            onBlur={commitSurahInput}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitSurahInput();
              }
            }}
            className="input-base"
          />
          <Button
            variant="soft"
            size="sm"
            icon="book-open"
            className="mt-2 w-full"
            onClick={() => {
              setSurahQuery("");
              setModalOpen(true);
            }}
          >
            All 114 Surahs
          </Button>

          <h3 className="mb-2 mt-5 font-display text-sm font-semibold">Search</h3>
          <div className="relative">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--soft))]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a verse..."
              aria-label="Search verses"
              className="input-base pl-9"
            />
          </div>

          <h3 className="mb-2 mt-5 font-display text-sm font-semibold">Display</h3>
          <div className="flex flex-col gap-2">
            <TogglePill
              active={showTranslation}
              onClick={() => setShowTranslation((v) => !v)}
            >
              Translation: {showTranslation ? "ON" : "OFF"}
            </TogglePill>
            <TogglePill active={autoPlayNext} onClick={() => setAutoPlayNext((v) => !v)}>
              Auto-play next: {autoPlayNext ? "ON" : "OFF"}
            </TogglePill>
          </div>
        </aside>

        {/* Reader */}
        <section className="glass min-w-0 rounded-3xl p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[rgb(var(--line)/0.1)] pb-4">
            <div>
              <h2 className="font-display text-lg font-semibold">
                Surah {info.name}{" "}
                <span lang="ar" style={{ fontFamily: ARABIC_FONT }}>
                  {info.ar}
                </span>
              </h2>
              <p className="mt-0.5 text-xs text-[rgb(var(--soft))]">
                {info.meaning} · {info.verses} verses
              </p>
            </div>
            {query.trim() ? (
              <span className="chip">
                {filteredVerses.length} match{filteredVerses.length === 1 ? "" : "es"}
              </span>
            ) : null}
          </div>

          {loading ? (
            <div className="space-y-4" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="shimmer h-36 rounded-2xl" />
              ))}
              <p className="text-center text-xs text-[rgb(var(--soft))]">Loading surah…</p>
            </div>
          ) : error ? (
            <EmptyState
              icon="alert-triangle"
              title="Couldn't load this surah"
              body={error}
              action={
                <Button variant="soft" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
                  Try again
                </Button>
              }
            />
          ) : filteredVerses.length === 0 ? (
            <EmptyState
              icon="search"
              title="No verses match your search"
              body="Try a different word or verse number."
            />
          ) : (
            <div className="space-y-4">
              {filteredVerses.map((v) => {
                const key = verseKey(surahNumber, v.numberInSurah);
                const saved = bookmarks.includes(key);
                const isPlaying = playing === v.numberInSurah;
                return (
                  <article
                    key={v.numberInSurah}
                    id={`quran-verse-${v.numberInSurah}`}
                    className={cn(
                      "rounded-2xl border p-4 transition-colors sm:p-5",
                      isPlaying
                        ? "border-[rgb(var(--accent)/0.55)] bg-[rgb(var(--accent)/0.08)]"
                        : "border-[rgb(var(--line)/0.1)] bg-[rgb(var(--ink)/0.03)]",
                    )}
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgb(var(--accent)/0.14)] px-3 py-1 text-[0.72rem] font-bold text-[rgb(var(--accent))]">
                        Verse {v.numberInSurah}
                      </span>
                      {isPlaying ? (
                        <span className="chip">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[rgb(var(--accent))]" />
                          {paused ? "Paused" : "Playing"}
                        </span>
                      ) : null}
                    </div>

                    <p
                      lang="ar"
                      dir="rtl"
                      className="text-right text-[1.55rem] leading-[2.1] text-[rgb(var(--ink))] sm:text-[1.7rem]"
                      style={{ fontFamily: ARABIC_FONT }}
                    >
                      {v.arabic}
                    </p>

                    {showTranslation ? (
                      <p className="mt-3 text-[0.9rem] leading-relaxed text-[rgb(var(--soft))]">
                        {v.translation || "Translation not available"}
                      </p>
                    ) : null}

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Button
                        variant="soft"
                        size="sm"
                        icon={isPlaying && !paused ? "pause" : "play"}
                        onClick={() => startPlayback(v.numberInSurah, false)}
                        disabled={!v.audio}
                      >
                        {isPlaying && !paused ? "Pause" : "Play"}
                      </Button>
                      <Button
                        variant="soft"
                        size="sm"
                        icon="star"
                        onClick={() => toggleBookmark(key)}
                        aria-pressed={saved}
                        className={cn(
                          saved &&
                            "border-amber-500/40 bg-amber-500/15 text-amber-400 hover:bg-amber-500/20",
                        )}
                      >
                        {saved ? "Saved" : "Save"}
                      </Button>
                    </div>

                    <div className="mt-3 rounded-xl border border-[rgb(var(--line)/0.1)] bg-[rgb(var(--surface)/0.35)] p-3">
                      <label
                        htmlFor={`note-${key}`}
                        className="mb-1.5 flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-wider text-[rgb(var(--soft))]"
                      >
                        <Icon name="notebook-pen" className="h-3.5 w-3.5" />
                        Note
                      </label>
                      <textarea
                        id={`note-${key}`}
                        value={notes[key] ?? ""}
                        onChange={(e) => setNote(key, e.target.value)}
                        placeholder="Add a note..."
                        rows={2}
                        className="input-base min-h-[4rem] resize-y text-[0.84rem]"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Saved verses */}
        <aside className="glass h-fit rounded-2xl p-4 xl:sticky xl:top-4">
          <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold">
            <Icon name="book-marked" className="h-4 w-4 text-[rgb(var(--accent))]" />
            Saved Verses
            {sortedBookmarks.length ? (
              <span className="ml-auto rounded-full bg-[rgb(var(--accent)/0.14)] px-2 py-0.5 text-[0.66rem] font-bold text-[rgb(var(--accent))]">
                {sortedBookmarks.length}
              </span>
            ) : null}
          </h3>
          {sortedBookmarks.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[rgb(var(--line)/0.16)] p-4 text-center text-[0.76rem] leading-relaxed text-[rgb(var(--soft))]">
              No bookmarks yet. Click &quot;Save&quot; on any verse.
            </p>
          ) : (
            <ul className="space-y-2">
              {sortedBookmarks.map((key) => {
                const { surah, verse } = parseVerseKey(key);
                const s = SURAH_BY_NUMBER[surah];
                return (
                  <li key={key} className="group relative">
                    <button
                      type="button"
                      onClick={() => jumpToBookmark(key)}
                      className="w-full rounded-xl border border-[rgb(var(--line)/0.12)] bg-[rgb(var(--ink)/0.03)] py-2 pl-3 pr-8 text-left transition hover:border-[rgb(var(--accent)/0.45)] hover:bg-[rgb(var(--accent)/0.08)]"
                    >
                      <span className="block text-[0.78rem] font-semibold text-[rgb(var(--ink))]">
                        {s?.name ?? `Surah ${surah}`} · {surah}:{verse}
                      </span>
                      <span className="block text-[0.68rem] text-[rgb(var(--soft))]">
                        Verse {verse}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(key)}
                      aria-label={`Remove bookmark ${s?.name ?? surah} ${verse}`}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[rgb(var(--soft))] opacity-60 transition hover:bg-[rgb(var(--ink)/0.08)] hover:text-rose-400 hover:opacity-100"
                    >
                      <Icon name="x" className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
      </div>

      {/* All surahs modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="All 114 Surahs" wide>
        <div className="relative mb-3">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--soft))]"
          />
          <input
            type="search"
            value={surahQuery}
            onChange={(e) => setSurahQuery(e.target.value)}
            placeholder="Search surahs..."
            aria-label="Search surahs"
            className="input-base pl-9"
            autoFocus
          />
        </div>
        {filteredSurahs.length === 0 ? (
          <p className="py-8 text-center text-sm text-[rgb(var(--soft))]">No surahs match that search.</p>
        ) : (
          <ul className="space-y-1.5">
            {filteredSurahs.map((s) => (
              <li key={s.number}>
                <button
                  type="button"
                  onClick={() => selectSurah(s.number)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition",
                    s.number === surahNumber
                      ? "border-[rgb(var(--accent)/0.5)] bg-[rgb(var(--accent)/0.12)]"
                      : "border-transparent hover:border-[rgb(var(--line)/0.14)] hover:bg-[rgb(var(--ink)/0.05)]",
                  )}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[rgb(var(--accent)/0.14)] text-[0.72rem] font-bold text-[rgb(var(--accent))]">
                    {s.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.84rem] font-semibold text-[rgb(var(--ink))]">
                      {s.name}
                    </span>
                    <span className="block truncate text-[0.7rem] text-[rgb(var(--soft))]">
                      {s.meaning} · {s.verses} verses
                    </span>
                  </span>
                  <span
                    lang="ar"
                    dir="rtl"
                    className="shrink-0 text-lg text-[rgb(var(--ink))]"
                    style={{ fontFamily: ARABIC_FONT }}
                  >
                    {s.ar}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      <audio
        ref={audioRef}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onEnded={onEnded}
        className="hidden"
      />
    </div>
  );
}
