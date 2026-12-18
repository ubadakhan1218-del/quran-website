import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { googleConfigured } from "@/lib/google";
import { AuthForm } from "@/components/auth/AuthForm";
import { Icon } from "@/components/ui/Icon";

const POINTS = [
  { icon: "messages-square", text: "Streaming AI chat with memory, folders and export" },
  { icon: "image", text: "Creative studio that generates real images" },
  { icon: "graduation-cap", text: "Study center with quizzes and flashcards" },
  { icon: "code-2", text: "Coding lab, research with citations, voice lab" },
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await currentUser();
  if (user) redirect("/dashboard");
  const { error } = await searchParams;

  return (
    <div className="mx-auto grid min-h-[100dvh] w-full max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-2">
      <div className="hidden lg:block">
        <Link href="/" className="mb-8 inline-flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl accent-fill text-white shadow-glow">
            <Icon name="sparkles" className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <span className="font-display text-base font-bold tracking-tight">
            Nexus<span className="accent-text">AI</span>
          </span>
        </Link>
        <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight">
          One workspace.
          <br />
          <span className="accent-text">Every AI superpower.</span>
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[rgb(var(--soft))]">
          Chat, create, study, code, research and plan — all powered by real models,
          with your history, memory and progress in one place.
        </p>
        <ul className="mt-7 space-y-3">
          {POINTS.map((p) => (
            <li key={p.text} className="flex items-center gap-3 text-[0.85rem] text-[rgb(var(--soft))]">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgb(var(--accent)/0.14)] text-[rgb(var(--accent))]">
                <Icon name={p.icon} className="h-4 w-4" />
              </span>
              {p.text}
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2.5 lg:hidden">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl accent-fill text-white">
            <Icon name="sparkles" className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <span className="font-display text-base font-bold tracking-tight">
            Nexus<span className="accent-text">AI</span>
          </span>
        </div>
        <div className="glass rounded-3xl p-6">
          <h2 className="font-display text-xl font-semibold tracking-tight">Welcome back</h2>
          <p className="mb-5 mt-1 text-xs text-[rgb(var(--soft))]">
            Sign in to pick up exactly where you left off.
          </p>
          <AuthForm mode="login" googleEnabled={googleConfigured()} initialError={error} />
        </div>
        <p className="mt-4 text-center text-[0.68rem] text-[rgb(var(--soft))]">
          Demo workspace: <span className="font-semibold">demo@nexus.ai</span> / demo1234
        </p>
      </div>
    </div>
  );
}
