import { StudioHeader } from "@/components/studio/StudioHeader";
import { VoiceStudio } from "@/components/studio/VoiceStudio";
import { isAiConfigured } from "@/lib/ai";

export const dynamic = "force-dynamic";

export default function VoicePage() {
  return (
    <div className="page-enter mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <StudioHeader
        icon="audio-lines"
        eyebrow="Voice lab"
        title="Talk to it. Hear it talk back."
        body="Real speech synthesis and real transcription through your AI provider. Record in the browser, upload a file, or turn any text into audio you can download."
      />
      <VoiceStudio aiReady={isAiConfigured()} />
    </div>
  );
}
