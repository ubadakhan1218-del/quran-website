import { StudioHeader } from "@/components/studio/StudioHeader";
import { StudioWorkbench } from "@/components/studio/StudioWorkbench";
import { ImageStudio } from "@/components/studio/ImageStudio";
import { isAiConfigured } from "@/lib/ai";
import { toolsByCategory } from "@/lib/tools";

export const dynamic = "force-dynamic";

export default function CreativePage() {
  const tools = toolsByCategory("creative");

  return (
    <div className="page-enter mx-auto w-full max-w-6xl space-y-5 px-4 py-5 sm:px-6">
      <StudioHeader
        icon="image"
        eyebrow="Creative studio"
        title="Make something you can see"
        body="Generate real images with a real image model, keep them in a private gallery, and use the art-direction tools to sharpen prompts and social visuals."
      />
      <ImageStudio aiReady={isAiConfigured()} />

      <div>
        <h2 className="mb-3 font-display text-sm font-semibold">Art direction tools</h2>
        <StudioWorkbench tools={tools} />
      </div>
    </div>
  );
}
