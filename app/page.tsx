import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { Icon } from "@/components/ui/Icon";
import { PLANS, PLAN_ORDER } from "@/lib/plans";

const MODULES = [
  { icon: "messages-square", title: "AI Chat", body: "Streaming conversations, personalities, folders and memory." },
  { icon: "pen-tool", title: "Writing Studio", body: "Essays, blogs, emails, resumes and SEO briefs." },
  { icon: "image", title: "Creative Studio", body: "Generate and keep images with styles and prompts." },
  { icon: "graduation-cap", title: "Study Center", body: "Tutor, quizzes, flashcards and progress tracking." },
  { icon: "code-2", title: "Coding Lab", body: "Generate, explain, debug and run code in a playground." },
  { icon: "search", title: "Research", body: "Reports, comparisons and fact-checks with sources." },
  { icon: "audio-lines", title: "Voice Lab", body: "Speech to text and text to speech, multilingual." },
  { icon: "file-text", title: "Documents", body: "Upload PDFs, summarise, translate and ask questions." },
  { icon: "list-checks", title: "Productivity", body: "Tasks, habits, goals and AI day planning." },
  { icon: "bot", title: "My Assistant", body: "Your own assistant name, personality and instructions." },
  { icon: "trophy", title: "Achievements", body: "XP, levels, streaks, badges and daily challenges." },
  { icon: "shield", title: "Admin", body: "Users, usage analytics, errors and feedback in one view." },
];

const CAPS = [
  { icon: "zap", title: "Real streaming", body: "Tokens arrive as the model writes them — no waiting for a spinner." },
  { icon: "bot", title: "Real memory", body: "Tell it to remember something and it stays with you, editable any time." },
  { icon: "layers", title: "Three models", body: "Flash, Core and Prime — switched per request, gated by plan." },
  { icon: "lock", title: "Server-side keys", body: "API keys never touch the browser. Usage is metered per account." },
];

export default async function LandingPage() {
  const user = await currentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16">
      <header className="sticky top-0 z-30 -mx-4 mb-10 flex items-center justify-between border-b border-[rgb(var(--line)/0.08)] bg-[rgb(var(--page)/0.7)] px-4 py-3 backdrop-blur-2xl">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl accent-fill text-white shadow-glow">
            <Icon name="sparkles" className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <span className="font-display text-base font-bold tracking-tight">
            Nexus<span className="accent-text">AI</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-[0.8rem] font-medium text-[rgb(var(--soft))] md:flex">
          <a href="#modules" className="transition hover:text-[rgb(var(--ink))]">Modules</a>
          <a href="#platform" className="transition hover:text-[rgb(var(--ink))]">Platform</a>
          <a href="#pricing" className="transition hover:text-[rgb(var(--ink))]">Pricing</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-lg px-3 py-1.5 text-[0.8rem] font-semibold text-[rgb(var(--soft))] transition hover:text-[rgb(var(--ink))]"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-xl accent-fill px-4 py-2 text-[0.8rem] font-semibold text-white shadow-[0_14px_30px_-14px_rgb(var(--accent)/0.9)] transition hover:brightness-110"
          >
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="grid items-center gap-10 py-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="page-enter">
          <span className="chip">
            <span className="h-1.5 w-1.5 animate-blink rounded-full bg-[rgb(var(--accent))]" />
            Real AI · 40+ tools · one workspace
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
            The AI super app that
            <br />
            <span className="accent-text">actually does the work.</span>
          </h1>
          <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-[rgb(var(--soft))]">
            Chat, write, design, study, code, research and plan in a single intelligent
            workspace. Streaming answers, long-term memory, real file understanding and
            a dashboard that keeps score of your progress.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-12 items-center gap-2 rounded-2xl accent-fill px-6 text-[0.9rem] font-semibold text-white shadow-[0_20px_45px_-20px_rgb(var(--accent)/0.95)] transition hover:brightness-110"
            >
              Start free
              <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-12 items-center gap-2 rounded-2xl border border-[rgb(var(--line)/0.18)] px-6 text-[0.9rem] font-semibold transition hover:border-[rgb(var(--accent)/0.55)]"
            >
              Explore the demo
            </Link>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[0.72rem] text-[rgb(var(--soft))]">
            {["No credit card", "Free plan forever", "Keys stay server-side"].map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5">
                <Icon name="check" className="h-3.5 w-3.5 text-emerald-400" />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Orb visual */}
        <div className="relative mx-auto hidden h-[22rem] w-full max-w-sm lg:block">
          <div className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2">
            <div className="absolute inset-0 animate-ring rounded-full border border-[rgb(var(--accent)/0.5)]" />
            <div className="absolute inset-4 animate-float rounded-full accent-fill opacity-80 blur-2xl" />
            <div className="relative flex h-full w-full items-center justify-center rounded-full border border-white/20 bg-[rgb(var(--surface)/0.55)] backdrop-blur-2xl">
              <Icon name="sparkles" className="h-10 w-10 text-white" strokeWidth={1.6} />
            </div>
          </div>
          {[
            { icon: "messages-square", label: "Chat", cls: "left-0 top-6" },
            { icon: "image", label: "Create", cls: "right-0 top-16" },
            { icon: "graduation-cap", label: "Learn", cls: "left-4 bottom-10" },
            { icon: "code-2", label: "Build", cls: "right-4 bottom-2" },
          ].map((m, i) => (
            <div
              key={m.label}
              className={`glass absolute ${m.cls} flex items-center gap-2 rounded-2xl px-3 py-2 animate-float`}
              style={{ animationDelay: `${i * 1.1}s` }}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[rgb(var(--accent)/0.16)] text-[rgb(var(--accent))]">
                <Icon name={m.icon} className="h-3.5 w-3.5" />
              </span>
              <span className="text-[0.72rem] font-semibold">{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Modules */}
      <section id="modules" className="py-14">
        <div className="mb-6 max-w-2xl">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--accent))]">
            Twelve modules
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            One account. Every surface you need.
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <div key={m.title} className="glass card-hover rounded-2xl p-4">
              <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--accent))]">
                <Icon name={m.icon} className="h-4 w-4" />
              </span>
              <h3 className="font-display text-sm font-semibold">{m.title}</h3>
              <p className="mt-1 text-[0.78rem] leading-relaxed text-[rgb(var(--soft))]">{m.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Platform */}
      <section id="platform" className="py-14">
        <div className="glass rounded-3xl p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--accent))]">
                Built properly
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">
                Not a demo. A working platform.
              </h2>
              <p className="mt-3 max-w-md text-[0.85rem] leading-relaxed text-[rgb(var(--soft))]">
                Every answer is generated by a real model through a secure server route.
                Your conversations, files, tasks and progress are stored in your own
                database — and usage is metered honestly.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {CAPS.map((c) => (
                <div key={c.title} className="rounded-2xl border border-[rgb(var(--line)/0.1)] p-3.5">
                  <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--accent))]">
                    <Icon name={c.icon} className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-[0.8rem] font-semibold">{c.title}</p>
                  <p className="mt-1 text-[0.72rem] leading-relaxed text-[rgb(var(--soft))]">{c.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-14">
        <div className="mb-6 text-center">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--accent))]">
            Pricing
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Start free. Upgrade when you feel it.
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PLAN_ORDER.map((key) => {
            const plan = PLANS[key];
            return (
              <div
                key={key}
                className={`glass relative rounded-2xl p-5 ${plan.highlight ? "border-[rgb(var(--accent)/0.5)]" : ""}`}
              >
                {plan.highlight ? (
                  <span className="absolute -top-2.5 left-5 rounded-full accent-fill px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-white">
                    Popular
                  </span>
                ) : null}
                <p className="font-display text-sm font-semibold">{plan.name}</p>
                <p className="mt-2 font-display text-3xl font-bold tracking-tight">
                  ${plan.price}
                  <span className="text-[0.7rem] font-medium text-[rgb(var(--soft))]">/mo</span>
                </p>
                <p className="mt-1 text-[0.72rem] text-[rgb(var(--soft))]">{plan.tagline}</p>
                <ul className="mt-4 space-y-1.5">
                  {plan.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex gap-1.5 text-[0.74rem] text-[rgb(var(--soft))]">
                      <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className={`mt-5 flex h-9 items-center justify-center rounded-xl text-[0.78rem] font-semibold transition ${
                    plan.highlight
                      ? "accent-fill text-white hover:brightness-110"
                      : "border border-[rgb(var(--line)/0.18)] hover:border-[rgb(var(--accent)/0.5)]"
                  }`}
                >
                  {key === "FREE" ? "Start free" : `Choose ${plan.name}`}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[rgb(var(--line)/0.1)] pt-6 text-[0.72rem] text-[rgb(var(--soft))] sm:flex-row">
        <p>© {new Date().getFullYear()} Nexus AI. Built for people who ship.</p>
        <div className="flex gap-4">
          <Link href="/login" className="hover:text-[rgb(var(--ink))]">Sign in</Link>
          <Link href="/register" className="hover:text-[rgb(var(--ink))]">Create account</Link>
        </div>
      </footer>
    </div>
  );
}
