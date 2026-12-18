import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { usageSummary } from "@/lib/usage";
import { isAiConfigured } from "@/lib/ai";
import { achievementsFor, levelInfo } from "@/lib/gamification";
import { challengeForToday, sparkForToday } from "@/lib/daily";
import { Icon } from "@/components/ui/Icon";
import { Badge, Progress, SectionTitle, Stat } from "@/components/ui/primitives";
import { greeting, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

const QUICK = [
  { href: "/chat", label: "New chat", icon: "messages-square" },
  { href: "/creative", label: "Generate image", icon: "image" },
  { href: "/writing?tool=blog", label: "Write an article", icon: "pen-tool" },
  { href: "/study?tool=tutor", label: "Learn something", icon: "graduation-cap" },
  { href: "/code?tool=debug", label: "Debug code", icon: "bug" },
  { href: "/productivity?tool=daily-plan", label: "Plan my day", icon: "calendar-days" },
];

export default async function DashboardPage() {
  const user = (await currentUser())!;
  const [usage, achievements, conversations, tasks, runsWeek] = await Promise.all([
    usageSummary(user),
    achievementsFor(user.id),
    db.conversation.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 4,
      select: { id: true, title: true, updatedAt: true, folder: true },
    }),
    db.task.findMany({
      where: { userId: user.id, done: false },
      orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
      take: 4,
      select: { id: true, title: true, priority: true, project: true },
    }),
    db.aiRun.count({
      where: { userId: user.id, createdAt: { gte: new Date(Date.now() - 7 * 86400000) } },
    }),
  ]);

  const lvl = levelInfo(user.xp);
  const challenge = challengeForToday();
  const spark = sparkForToday();
  const unlocked = achievements.filter((a) => a.unlocked);

  return (
    <div className="page-enter mx-auto w-full max-w-6xl space-y-5 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[rgb(var(--accent))]">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {greeting()}, {user.name.split(" ")[0]}.
          </h1>
          <p className="mt-1 text-[0.85rem] text-[rgb(var(--soft))]">
            {usage.remaining > 0
              ? `${usage.remaining === 100000 ? "Unlimited" : usage.remaining} AI runs left today on ${usage.planName}.`
              : "You've used today's AI runs — upgrade for more headroom."}
          </p>
        </div>
        <Link
          href="/chat"
          className="inline-flex h-10 items-center gap-2 rounded-xl accent-fill px-4 text-[0.82rem] font-semibold text-white shadow-[0_16px_34px_-18px_rgb(var(--accent)/0.9)] transition hover:brightness-110"
        >
          <Icon name="plus" className="h-4 w-4" />
          New conversation
        </Link>
      </div>

      {!isAiConfigured() ? (
        <div className="glass flex flex-wrap items-center gap-3 rounded-2xl border-amber-500/30 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <Icon name="alert-triangle" className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[0.85rem] font-semibold">The AI engine is not connected yet</p>
            <p className="text-[0.75rem] text-[rgb(var(--soft))]">
              Add an <code className="rounded bg-[rgb(var(--ink)/0.08)] px-1">OPENAI_API_KEY</code> in
              Secrets. Every studio is already wired — they switch on the moment a key lands.
            </p>
          </div>
          <Link
            href="/settings"
            className="rounded-lg border border-[rgb(var(--line)/0.2)] px-3 py-1.5 text-[0.75rem] font-semibold"
          >
            Connection status
          </Link>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Level" value={`${lvl.level}`} hint={`${user.xp} XP · ${lvl.pct}% to next`} icon="zap" />
        <Stat label="Streak" value={`${user.streak} days`} hint="Keep showing up" icon="flame" tone="warn" />
        <Stat
          label="AI runs today"
          value={`${usage.used}/${usage.limit === 100000 ? "∞" : usage.limit}`}
          hint={`${runsWeek} in the last 7 days`}
          icon="activity"
          tone="success"
        />
        <Stat label="Achievements" value={`${unlocked.length}/${achievements.length}`} hint="Badges unlocked" icon="trophy" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="glass rounded-2xl p-4">
            <SectionTitle
              eyebrow="Today"
              title="Daily challenge"
              body="A small prompt that stretches a different muscle each day."
              action={<Badge tone="accent">+{challenge.xp} XP</Badge>}
            />
            <p className="text-[0.9rem] font-medium leading-relaxed">{challenge.title}</p>
            <p className="mt-1.5 text-[0.8rem] leading-relaxed text-[rgb(var(--soft))]">
              {challenge.prompt}
            </p>
            <Link
              href={challenge.href}
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[rgb(var(--accent)/0.14)] px-3 text-[0.78rem] font-semibold text-[rgb(var(--accent))] transition hover:bg-[rgb(var(--accent)/0.22)]"
            >
              Accept the challenge
              <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="glass rounded-2xl p-4">
            <SectionTitle eyebrow="Shortcuts" title="Jump back in" />
            <div className="grid gap-2 sm:grid-cols-2">
              {QUICK.map((q) => (
                <Link
                  key={q.href}
                  href={q.href}
                  className="group flex items-center gap-2.5 rounded-xl border border-[rgb(var(--line)/0.1)] px-3 py-2.5 transition hover:border-[rgb(var(--accent)/0.45)] hover:bg-[rgb(var(--accent)/0.06)]"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgb(var(--accent)/0.13)] text-[rgb(var(--accent))]">
                    <Icon name={q.icon} className="h-4 w-4" />
                  </span>
                  <span className="text-[0.8rem] font-semibold">{q.label}</span>
                  <Icon
                    name="arrow-up-right"
                    className="ml-auto h-3.5 w-3.5 text-[rgb(var(--soft))] opacity-0 transition group-hover:opacity-100"
                  />
                </Link>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-4">
            <SectionTitle
              eyebrow="History"
              title="Recent conversations"
              action={
                <Link href="/chat" className="text-[0.75rem] font-semibold text-[rgb(var(--accent))] hover:underline">
                  View all
                </Link>
              }
            />
            {conversations.length ? (
              <ul className="divide-y divide-[rgb(var(--line)/0.08)]">
                {conversations.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/chat?c=${c.id}`}
                      className="flex items-center gap-3 py-2.5 transition hover:text-[rgb(var(--accent))]"
                    >
                      <Icon name="message-circle" className="h-4 w-4 shrink-0 text-[rgb(var(--soft))]" />
                      <span className="min-w-0 flex-1 truncate text-[0.82rem] font-medium">{c.title}</span>
                      <span className="chip hidden sm:inline-flex">{c.folder}</span>
                      <span className="text-[0.7rem] text-[rgb(var(--soft))]">{timeAgo(c.updatedAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-[0.8rem] text-[rgb(var(--soft))]">
                No conversations yet — your first one is one click away.
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass rounded-2xl p-4">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-[rgb(var(--accent))]">
              Daily spark
            </p>
            <p className="mt-2 font-display text-[0.95rem] font-medium leading-relaxed">
              “{spark.text}”
            </p>
            <p className="mt-1.5 text-[0.72rem] text-[rgb(var(--soft))]">— {spark.author}</p>
          </div>

          <div className="glass rounded-2xl p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[0.8rem] font-semibold">Usage today</p>
              <span className="text-[0.7rem] text-[rgb(var(--soft))]">{usage.pct}%</span>
            </div>
            <Progress value={usage.pct} />
            <p className="mt-2 text-[0.72rem] leading-relaxed text-[rgb(var(--soft))]">
              {usage.used} of {usage.limit === 100000 ? "unlimited" : usage.limit} runs used on{" "}
              {usage.planName}.
            </p>
            <Link
              href="/pricing"
              className="mt-3 flex h-8 items-center justify-center rounded-lg border border-[rgb(var(--line)/0.16)] text-[0.74rem] font-semibold transition hover:border-[rgb(var(--accent)/0.5)]"
            >
              Compare plans
            </Link>
          </div>

          <div className="glass rounded-2xl p-4">
            <SectionTitle
              eyebrow="Focus"
              title="Next up"
              action={
                <Link href="/productivity" className="text-[0.72rem] font-semibold text-[rgb(var(--accent))] hover:underline">
                  Tasks
                </Link>
              }
            />
            {tasks.length ? (
              <ul className="space-y-2">
                {tasks.map((t) => (
                  <li key={t.id} className="flex items-start gap-2">
                    <span
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        t.priority === "high"
                          ? "bg-rose-400"
                          : t.priority === "low"
                            ? "bg-emerald-400"
                            : "bg-amber-400"
                      }`}
                    />
                    <span className="min-w-0">
                      <span className="block text-[0.8rem] leading-snug">{t.title}</span>
                      <span className="text-[0.68rem] text-[rgb(var(--soft))]">{t.project}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-4 text-center text-[0.76rem] text-[rgb(var(--soft))]">
                Nothing due. Enjoy the quiet.
              </p>
            )}
          </div>

          <div className="glass rounded-2xl p-4">
            <SectionTitle
              eyebrow="Progress"
              title="Recent badges"
              action={
                <Link href="/achievements" className="text-[0.72rem] font-semibold text-[rgb(var(--accent))] hover:underline">
                  All
                </Link>
              }
            />
            <div className="flex flex-wrap gap-2">
              {unlocked.slice(-4).map((a) => (
                <span
                  key={a.code}
                  className="flex items-center gap-1.5 rounded-lg border border-[rgb(var(--line)/0.12)] px-2 py-1 text-[0.7rem]"
                  title={a.description}
                >
                  <Icon name={a.icon} className="h-3.5 w-3.5 text-[rgb(var(--accent))]" />
                  {a.name}
                </span>
              ))}
              {!unlocked.length ? (
                <p className="text-[0.76rem] text-[rgb(var(--soft))]">
                  Your first badge unlocks with your first AI run.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
