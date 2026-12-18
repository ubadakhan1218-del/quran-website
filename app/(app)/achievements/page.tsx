import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { achievementsFor, levelInfo } from "@/lib/gamification";
import { challengeForToday } from "@/lib/daily";
import { Icon } from "@/components/ui/Icon";
import { Badge, Progress, SectionTitle } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AchievementsPage() {
  const user = (await currentUser())!;
  const [achievements, tasksDone, conversations, decks, images, quizzes] = await Promise.all([
    achievementsFor(user.id),
    db.task.count({ where: { userId: user.id, done: true } }),
    db.conversation.count({ where: { userId: user.id } }),
    db.deck.count({ where: { userId: user.id } }),
    db.imageAsset.count({ where: { userId: user.id } }),
    db.quizAttempt.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const lvl = levelInfo(user.xp);
  const unlocked = achievements.filter((a) => a.unlocked);
  const challenge = challengeForToday();

  return (
    <div className="page-enter mx-auto w-full max-w-5xl space-y-5 px-4 py-5 sm:px-6">
      <div className="glass relative overflow-hidden rounded-3xl p-6">
        <div className="absolute -right-10 -top-16 h-52 w-52 rounded-full accent-fill opacity-25 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          <div className="relative flex h-20 w-20 items-center justify-center">
            <span className="absolute inset-0 animate-ring rounded-full border border-[rgb(var(--accent)/0.5)]" />
            <span className="flex h-20 w-20 items-center justify-center rounded-full accent-fill font-display text-2xl font-bold text-white shadow-glow">
              {lvl.level}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--accent))]">
              Level {lvl.level} · {user.xp} XP
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              {user.name.split(" ")[0]}'s progress
            </h1>
            <div className="mt-2 max-w-sm">
              <Progress value={lvl.pct} />
              <p className="mt-1 text-[0.7rem] text-[rgb(var(--soft))]">
                {lvl.span - lvl.into} XP to level {lvl.level + 1}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="rounded-2xl border border-[rgb(var(--line)/0.12)] px-4 py-2 text-center">
              <p className="font-display text-lg font-bold">{user.streak}</p>
              <p className="text-[0.62rem] uppercase tracking-wide text-[rgb(var(--soft))]">day streak</p>
            </div>
            <div className="rounded-2xl border border-[rgb(var(--line)/0.12)] px-4 py-2 text-center">
              <p className="font-display text-lg font-bold">
                {unlocked.length}/{achievements.length}
              </p>
              <p className="text-[0.62rem] uppercase tracking-wide text-[rgb(var(--soft))]">badges</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="glass rounded-2xl p-4">
          <SectionTitle eyebrow="Collection" title="Badges" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {achievements.map((a) => (
              <div
                key={a.code}
                className={cn(
                  "rounded-2xl border p-3 transition",
                  a.unlocked
                    ? "border-[rgb(var(--accent)/0.4)] bg-[rgb(var(--accent)/0.08)]"
                    : "border-[rgb(var(--line)/0.1)] opacity-60",
                )}
                title={a.description}
              >
                <span
                  className={cn(
                    "mb-2 flex h-9 w-9 items-center justify-center rounded-xl",
                    a.unlocked
                      ? "accent-fill text-white"
                      : "bg-[rgb(var(--ink)/0.07)] text-[rgb(var(--soft))]",
                  )}
                >
                  <Icon name={a.icon} className="h-4 w-4" />
                </span>
                <p className="text-[0.78rem] font-semibold leading-tight">{a.name}</p>
                <p className="mt-0.5 text-[0.66rem] leading-snug text-[rgb(var(--soft))]">
                  {a.description}
                </p>
                {a.unlocked ? (
                  <p className="mt-1.5 text-[0.6rem] uppercase tracking-wide text-[rgb(var(--accent))]">
                    unlocked
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass rounded-2xl p-4">
            <SectionTitle eyebrow="Today" title="Daily challenge" action={<Badge tone="accent">+{challenge.xp} XP</Badge>} />
            <p className="text-[0.85rem] font-medium">{challenge.title}</p>
            <p className="mt-1 text-[0.76rem] leading-relaxed text-[rgb(var(--soft))]">{challenge.prompt}</p>
            <Link
              href={challenge.href}
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[rgb(var(--accent)/0.14)] px-3 text-[0.76rem] font-semibold text-[rgb(var(--accent))]"
            >
              Accept
              <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="glass rounded-2xl p-4">
            <SectionTitle eyebrow="Stats" title="Your activity" />
            <ul className="space-y-2 text-[0.8rem]">
              {[
                { label: "Tasks completed", value: tasksDone, icon: "check-circle-2" },
                { label: "Conversations", value: conversations, icon: "messages-square" },
                { label: "Flashcard decks", value: decks, icon: "layers" },
                { label: "Images created", value: images, icon: "image" },
                { label: "Quizzes taken", value: quizzes.length, icon: "list-checks" },
              ].map((s) => (
                <li key={s.label} className="flex items-center gap-2">
                  <Icon name={s.icon} className="h-3.5 w-3.5 text-[rgb(var(--soft))]" />
                  <span className="flex-1 text-[rgb(var(--soft))]">{s.label}</span>
                  <span className="font-display font-semibold">{s.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
