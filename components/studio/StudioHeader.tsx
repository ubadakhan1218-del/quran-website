import { Icon } from "@/components/ui/Icon";

export function StudioHeader({
  icon,
  eyebrow,
  title,
  body,
  right,
}: {
  icon: string;
  eyebrow: string;
  title: string;
  body: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl accent-fill text-white shadow-glow">
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--accent))]">
            {eyebrow}
          </p>
          <h1 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
          <p className="mt-1 max-w-2xl text-[0.82rem] leading-relaxed text-[rgb(var(--soft))]">
            {body}
          </p>
        </div>
      </div>
      {right}
    </div>
  );
}
