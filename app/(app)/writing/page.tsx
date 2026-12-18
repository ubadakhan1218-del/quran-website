import { StudioHeader } from "@/components/studio/StudioHeader";
import { StudioWorkbench } from "@/components/studio/StudioWorkbench";
import { toolsByCategory } from "@/lib/tools";

export const dynamic = "force-dynamic";

export default async function WritingPage({
  searchParams,
}: {
  searchParams: Promise<{ tool?: string }>;
}) {
  const { tool } = await searchParams;
  const tools = toolsByCategory("writing");

  return (
    <div className="page-enter mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <StudioHeader
        icon="pen-tool"
        eyebrow="Writing studio"
        title="Words that land"
        body="Thirteen writing tools sharing one engine: essays, stories, blogs, emails, resumes, SEO briefs and more. Everything streams live and can be saved straight into your notes."
        right={<span className="chip">{tools.length} tools</span>}
      />
      <StudioWorkbench tools={tools} initialId={tool} />
    </div>
  );
}
