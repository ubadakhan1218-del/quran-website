import { StudioHeader } from "@/components/studio/StudioHeader";
import { StudioWorkbench } from "@/components/studio/StudioWorkbench";
import { toolsByCategory } from "@/lib/tools";

export const dynamic = "force-dynamic";

export default async function ResearchPage({
  searchParams,
}: {
  searchParams: Promise<{ tool?: string }>;
}) {
  const { tool } = await searchParams;
  const tools = toolsByCategory("research");
  const live = Boolean(process.env.TAVILY_API_KEY?.trim());

  return (
    <div className="page-enter mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <StudioHeader
        icon="search"
        eyebrow="Research lab"
        title="Investigate with receipts"
        body="Reports, comparisons, topic maps and fact-checks. When live search is connected, every research run is grounded in real sources and cited."
        right={
          <span className="chip">
            <span
              className={`h-1.5 w-1.5 rounded-full ${live ? "bg-emerald-400" : "bg-amber-400"}`}
            />
            {live ? "Live search on" : "Live search off"}
          </span>
        }
      />
      <StudioWorkbench tools={tools} initialId={tool} />
    </div>
  );
}
