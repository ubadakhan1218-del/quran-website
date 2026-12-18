import { StudioHeader } from "@/components/studio/StudioHeader";
import { AssistantStudio } from "@/components/assistant/AssistantStudio";

export const dynamic = "force-dynamic";

export default function AssistantPage() {
  return (
    <div className="page-enter mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <StudioHeader
        icon="bot"
        eyebrow="My assistant"
        title="Your companion, your rules"
        body="Name it, shape its personality, give it standing instructions and decide exactly what it remembers about you."
      />
      <AssistantStudio />
    </div>
  );
}
