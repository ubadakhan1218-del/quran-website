export default function Loading() {
  return (
    <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 animate-ring rounded-full border border-[rgb(var(--accent)/0.5)]" />
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl accent-fill text-white shadow-glow">
          <svg viewBox="0 0 24 24" className="h-6 w-6 animate-spin" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3v3m0 12v3M3 12h3m12 0h3" strokeLinecap="round" />
          </svg>
        </span>
      </div>
      <p className="text-[0.78rem] text-[rgb(var(--soft))]">Warming up the engines…</p>
    </div>
  );
}
