import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { googleConfigured } from "@/lib/google";
import { AuthForm } from "@/components/auth/AuthForm";
import { Icon } from "@/components/ui/Icon";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await currentUser();
  if (user) redirect("/dashboard");
  const { error } = await searchParams;

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-center px-4 py-10">
      <Link href="/" className="mb-6 inline-flex items-center gap-2.5 self-start">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl accent-fill text-white shadow-glow">
          <Icon name="sparkles" className="h-4.5 w-4.5" strokeWidth={2.2} />
        </span>
        <span className="font-display text-base font-bold tracking-tight">
          Nexus<span className="accent-text">AI</span>
        </span>
      </Link>

      <div className="glass rounded-3xl p-6">
        <h1 className="font-display text-xl font-semibold tracking-tight">Create your workspace</h1>
        <p className="mb-5 mt-1 text-xs text-[rgb(var(--soft))]">
          Free plan included. No credit card, no setup.
        </p>
        <AuthForm mode="register" googleEnabled={googleConfigured()} initialError={error} />
      </div>

      <p className="mt-4 text-center text-[0.68rem] leading-relaxed text-[rgb(var(--soft))]">
        By creating an account you agree to use the AI responsibly.
        <br />
        The first account created becomes the workspace admin.
      </p>
    </div>
  );
}
