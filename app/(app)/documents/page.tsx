import { StudioHeader } from "@/components/studio/StudioHeader";
import { DocumentStudio } from "@/components/studio/DocumentStudio";
import { StudioWorkbench } from "@/components/studio/StudioWorkbench";
import { toolsByCategory } from "@/lib/tools";

export const dynamic = "force-dynamic";

export default function DocumentsPage() {
  const tools = toolsByCategory("documents");

  return (
    <div className="page-enter mx-auto w-full max-w-6xl space-y-5 px-4 py-5 sm:px-6">
      <StudioHeader
        icon="file-text"
        eyebrow="Document center"
        title="Your files, understood"
        body="Upload PDFs and text files, then summarise, translate, interrogate or analyse them. Files stay private to your account and are read on the server."
      />
      <DocumentStudio />
      <div>
        <h2 className="mb-3 font-display text-sm font-semibold">Work on a document</h2>
        <StudioWorkbench tools={tools} />
      </div>
    </div>
  );
}
