"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Button, Badge, EmptyState, Progress } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/Toast";
import { useUser } from "@/components/shell/UserProvider";
import { StudioWorkbench } from "./StudioWorkbench";
import { readError } from "@/lib/sse";
import { cn } from "@/lib/utils";
import type { ToolDef } from "@/lib/tools";

type Question = { question: string; options: string[]; answer: number; explanation: string };
type Card = { front: string; back: string };
type Deck = { id: string; title: string; topic: string; cards: Card[]; createdAt: string };
type Attempt = { id: string; topic: string; score: number; total: number; createdAt: string };

const TABS = [
  { id: "tools", label: "Study tools", icon: "graduation-cap" },
  { id: "quiz", label: "Quiz", icon: "list-checks" },
  { id: "cards", label: "Flashcards", icon: "layers" },
  { id: "progress", label: "Progress", icon: "trending-up" },
];

export function StudyStudio({ tools, initialId }: { tools: ToolDef[]; initialId?: string }) {
  const [tab, setTab] = useState("tools");
  const { aiReady, refresh } = useUser();

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[0.78rem] font-semibold transition",
              tab === t.id
                ? "bg-[rgb(var(--accent)/0.16)] text-[rgb(var(--accent))]"
                : "text-[rgb(var(--soft))] hover:bg-[rgb(var(--ink)/0.06)] hover:text-[rgb(var(--ink))]",
            )}
          >
            <Icon name={t.icon} className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "tools" ? <StudioWorkbench tools={tools} initialId={initialId} /> : null}
      {tab === "quiz" ? <QuizPanel aiReady={aiReady} onDone={refresh} /> : null}
      {tab === "cards" ? <FlashcardPanel aiReady={aiReady} /> : null}
      {tab === "progress" ? <ProgressPanel /> : null}
    </div>
  );
}

function QuizPanel({ aiReady, onDone }: { aiReady: boolean; onDone: () => void }) {
  const { toast } = useToast();
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState("5");
  const [difficulty, setDifficulty] = useState("Medium");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!topic.trim()) {
      setError("Give the quiz a topic first.");
      return;
    }
    setLoading(true);
    setError("");
    setQuestions([]);
    setAnswers({});
    setChecked(false);
    try {
      const res = await fetch("/api/ai/json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "quiz", values: { topic, count, difficulty } }),
      });
      if (!res.ok) {
        setError(await readError(res));
        return;
      }
      const data = await res.json();
      const list: Question[] = Array.isArray(data?.data?.questions) ? data.data.questions : [];
      if (!list.length) {
        setError("The model returned no questions. Try a more specific topic.");
        return;
      }
      setQuestions(list);
    } catch {
      setError("Could not reach the AI engine.");
    } finally {
      setLoading(false);
    }
  };

  const score = questions.reduce(
    (acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0),
    0,
  );

  const submit = async () => {
    setChecked(true);
    if (!questions.length) return;
    try {
      await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, score, total: questions.length }),
      });
      onDone();
      toast(`Scored ${score}/${questions.length} — nice work.`);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_7rem_8rem_auto]">
          <label className="block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Topic
            </span>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Photosynthesis, WW2 causes, linear algebra…"
              className="input-base"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Questions
            </span>
            <select value={count} onChange={(e) => setCount(e.target.value)} className="input-base">
              {["5", "10", "15"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Difficulty
            </span>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="input-base"
            >
              {["Easy", "Medium", "Hard", "Mixed"].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <Button onClick={generate} loading={loading} icon="sparkles" disabled={!aiReady}>
              Generate
            </Button>
          </div>
        </div>
        {error ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-rose-500/10 px-3 py-2 text-[0.75rem] text-rose-300">
            <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        ) : null}
      </div>

      {questions.length ? (
        <div className="space-y-3">
          {questions.map((q, i) => (
            <div key={i} className="glass rounded-2xl p-4">
              <p className="mb-2.5 text-[0.86rem] font-semibold leading-relaxed">
                {i + 1}. {q.question}
              </p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {q.options.map((opt, oi) => {
                  const selected = answers[i] === oi;
                  const correct = checked && oi === q.answer;
                  const wrong = checked && selected && oi !== q.answer;
                  return (
                    <button
                      key={oi}
                      onClick={() => !checked && setAnswers((prev) => ({ ...prev, [i]: oi }))}
                      className={cn(
                        "flex items-start gap-2 rounded-xl border px-3 py-2 text-left text-[0.8rem] transition",
                        correct
                          ? "border-emerald-500/50 bg-emerald-500/12 text-emerald-200"
                          : wrong
                            ? "border-rose-500/50 bg-rose-500/12 text-rose-200"
                            : selected
                              ? "border-[rgb(var(--accent)/0.55)] bg-[rgb(var(--accent)/0.12)]"
                              : "border-[rgb(var(--line)/0.14)] hover:border-[rgb(var(--accent)/0.4)]",
                      )}
                    >
                      <span className="mt-0.5 font-mono text-[0.66rem] text-[rgb(var(--soft))]">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
              {checked ? (
                <p className="mt-2 rounded-lg bg-[rgb(var(--ink)/0.05)] px-2.5 py-1.5 text-[0.74rem] leading-relaxed text-[rgb(var(--soft))]">
                  {q.explanation}
                </p>
              ) : null}
            </div>
          ))}
          {!checked ? (
            <Button onClick={submit} icon="check" disabled={Object.keys(answers).length === 0}>
              Check answers ({Object.keys(answers).length}/{questions.length})
            </Button>
          ) : (
            <div className="glass flex flex-wrap items-center gap-3 rounded-2xl p-4">
              <Badge tone={score / questions.length >= 0.8 ? "success" : "warn"}>
                {score}/{questions.length} correct
              </Badge>
              <Progress value={(score / questions.length) * 100} className="max-w-xs" />
              <Button
                variant="soft"
                onClick={() => {
                  setQuestions([]);
                  setChecked(false);
                  setAnswers({});
                }}
              >
                New quiz
              </Button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

function FlashcardPanel({ aiReady }: { aiReady: boolean }) {
  const { toast } = useToast();
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState("8");
  const [cards, setCards] = useState<Card[]>([]);
  const [title, setTitle] = useState("");
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [decks, setDecks] = useState<Deck[]>([]);
  const [openDeck, setOpenDeck] = useState<Deck | null>(null);

  const loadDecks = async () => {
    const res = await fetch("/api/decks", { cache: "no-store" });
    if (res.ok) setDecks((await res.json()).decks || []);
  };

  useEffect(() => {
    loadDecks();
  }, []);

  const generate = async () => {
    if (!topic.trim()) {
      setError("Add a topic to build cards from.");
      return;
    }
    setLoading(true);
    setError("");
    setCards([]);
    try {
      const res = await fetch("/api/ai/json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "flashcards", values: { topic, count } }),
      });
      if (!res.ok) {
        setError(await readError(res));
        return;
      }
      const data = await res.json();
      const list: Card[] = Array.isArray(data?.data?.cards) ? data.data.cards : [];
      if (!list.length) {
        setError("No cards came back. Try a narrower topic.");
        return;
      }
      setCards(list);
      setTitle(String(data?.data?.title || topic));
      setFlipped({});
    } catch {
      setError("Could not reach the AI engine.");
    } finally {
      setLoading(false);
    }
  };

  const save = async () => {
    const res = await fetch("/api/decks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, topic, cards }),
    });
    if (res.ok) {
      toast("Deck saved to your library.");
      loadDecks();
    } else {
      toast("Could not save the deck.", "error");
    }
  };

  const deleteDeck = async (id: string) => {
    await fetch(`/api/decks?id=${id}`, { method: "DELETE" });
    if (openDeck?.id === id) setOpenDeck(null);
    loadDecks();
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_7rem_auto]">
          <label className="block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Topic
            </span>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Cell organelles, Spanish verbs, marketing funnel…"
              className="input-base"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-wide text-[rgb(var(--soft))]">
              Cards
            </span>
            <select value={count} onChange={(e) => setCount(e.target.value)} className="input-base">
              {["6", "8", "12", "20"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <Button onClick={generate} loading={loading} icon="sparkles" disabled={!aiReady}>
              Build deck
            </Button>
          </div>
        </div>
        {error ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-rose-500/10 px-3 py-2 text-[0.75rem] text-rose-300">
            <Icon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        ) : null}
      </div>

      {cards.length ? (
        <div className="glass rounded-2xl p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="font-display text-sm font-semibold">{title}</p>
              <p className="text-[0.7rem] text-[rgb(var(--soft))]">Tap a card to flip it</p>
            </div>
            <Button size="sm" variant="soft" onClick={save} icon="save">
              Save deck
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {cards.map((c, i) => (
              <button
                key={i}
                onClick={() => setFlipped((prev) => ({ ...prev, [i]: !prev[i] }))}
                className="min-h-[6.5rem] rounded-xl border border-[rgb(var(--line)/0.14)] p-3 text-left transition hover:border-[rgb(var(--accent)/0.45)]"
              >
                <span className="mb-1 block text-[0.6rem] font-semibold uppercase tracking-wide text-[rgb(var(--accent))]">
                  {flipped[i] ? "Answer" : "Question"}
                </span>
                <span className="text-[0.82rem] leading-relaxed">
                  {flipped[i] ? c.back : c.front}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="glass rounded-2xl p-4">
        <p className="mb-2 font-display text-sm font-semibold">Your decks</p>
        {decks.length ? (
          <ul className="divide-y divide-[rgb(var(--line)/0.08)]">
            {decks.map((d) => (
              <li key={d.id} className="flex items-center gap-2 py-2">
                <button
                  onClick={() => setOpenDeck(openDeck?.id === d.id ? null : d)}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate text-[0.82rem] font-medium">{d.title}</span>
                  <span className="text-[0.68rem] text-[rgb(var(--soft))]">
                    {(d.cards as Card[]).length} cards
                  </span>
                </button>
                <button
                  onClick={() => deleteDeck(d.id)}
                  className="rounded p-1.5 text-[rgb(var(--soft))] hover:text-rose-400"
                  aria-label="Delete deck"
                >
                  <Icon name="trash-2" className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="layers" title="No saved decks yet" body="Build a deck above and save it to practise later." />
        )}
        {openDeck ? (
          <div className="mt-3 grid gap-2 border-t border-[rgb(var(--line)/0.1)] pt-3 sm:grid-cols-2">
            {(openDeck.cards as Card[]).map((c, i) => (
              <div key={i} className="rounded-lg bg-[rgb(var(--ink)/0.05)] p-2.5">
                <p className="text-[0.78rem] font-semibold">{c.front}</p>
                <p className="mt-1 text-[0.74rem] text-[rgb(var(--soft))]">{c.back}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ProgressPanel() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [decks, setDecks] = useState<Deck[]>([]);

  useEffect(() => {
    fetch("/api/quizzes", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { attempts: [] }))
      .then((d) => setAttempts(d.attempts || []))
      .catch(() => {});
    fetch("/api/decks", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { decks: [] }))
      .then((d) => setDecks(d.decks || []))
      .catch(() => {});
  }, []);

  const avg = attempts.length
    ? Math.round(
        (attempts.reduce((a, x) => a + x.score / Math.max(1, x.total), 0) / attempts.length) * 100,
      )
    : 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="glass rounded-2xl p-4">
          <p className="text-[0.7rem] uppercase tracking-wide text-[rgb(var(--soft))]">Quizzes taken</p>
          <p className="font-display text-2xl font-bold">{attempts.length}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-[0.7rem] uppercase tracking-wide text-[rgb(var(--soft))]">Average score</p>
          <p className="font-display text-2xl font-bold">{avg}%</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-[0.7rem] uppercase tracking-wide text-[rgb(var(--soft))]">Saved decks</p>
          <p className="font-display text-2xl font-bold">{decks.length}</p>
        </div>
      </div>

      <div className="glass rounded-2xl p-4">
        <p className="mb-2 font-display text-sm font-semibold">Recent attempts</p>
        {attempts.length ? (
          <ul className="space-y-2">
            {attempts.map((a) => (
              <li key={a.id} className="flex items-center gap-3">
                <span className="min-w-0 flex-1 truncate text-[0.8rem]">{a.topic}</span>
                <span className="text-[0.7rem] text-[rgb(var(--soft))]">
                  {new Date(a.createdAt).toLocaleDateString()}
                </span>
                <Badge tone={a.score / a.total >= 0.8 ? "success" : "warn"}>
                  {a.score}/{a.total}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center text-[0.78rem] text-[rgb(var(--soft))]">
            Take a quiz and your results land here.
          </p>
        )}
      </div>
    </div>
  );
}
