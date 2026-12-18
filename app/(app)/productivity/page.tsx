import { StudioHeader } from "@/components/studio/StudioHeader";
import { ProductivityStudio } from "@/components/productivity/ProductivityStudio";
import { toolsByCategory } from "@/lib/tools";

export const dynamic = "force-dynamic";

export default async function ProductivityPage({
  searchParams,
}: {
  searchParams: Promise<{ tool?: string }>;
}) {
  const { tool } = await searchParams;
  const tools = toolsByCategory("productivity");

  return (
    <div className="page-enter mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <StudioHeader
        icon="list-checks"
        eyebrow="Productivity"
        title="Plan it, then actually do it"
        body="Tasks, habits, goals and notes that persist — plus an AI planner that time-blocks your day around your real energy."
      />
      <ProductivityStudio tools={tools} initialId={tool} />
    </div>
  );
}
