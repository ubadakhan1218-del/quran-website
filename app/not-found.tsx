import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-display text-6xl font-bold accent-text">404</p>
      <h1 className="font-display text-xl font-semibold">This page drifted out of orbit</h1>
      <p className="max-w-sm text-[0.85rem] text-[rgb(var(--soft))]">
        The route you asked for doesn't exist. Head back to your dashboard and pick up where you left off.
      </p>
      <Link
        href="/dashboard"
        className="mt-2 inline-flex h-10 items-center rounded-xl accent-fill px-4 text-[0.82rem] font-semibold text-white"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
