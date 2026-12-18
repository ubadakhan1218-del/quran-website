import { StudioHeader } from "@/components/studio/StudioHeader";
import { StudioWorkbench } from "@/components/studio/StudioWorkbench";
import { toolsByCategory } from "@/lib/tools";

export const dynamic = "force-dynamic";

export default async function CodePage({
  searchParams,
}: {
  searchParams: Promise<{ tool?: string }>;
}) {
  const { tool } = await searchParams;
  const tools = toolsByCategory("code");

  return (
    <div className="page-enter mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <StudioHeader
        icon="code-2"
        eyebrow="Coding lab"
        title="Build, explain, debug"
        body="Generate production-shaped code, understand unfamiliar files, hunt bugs and draft docs. The playground runs HTML, CSS and JavaScript locally in a sandboxed frame."
        right={<span className="chip">{tools.length} tools</span>}
      />
      <StudioWorkbench tools={tools} initialId={tool} />
    </div>
  );
}
