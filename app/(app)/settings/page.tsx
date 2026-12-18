import { StudioHeader } from "@/components/studio/StudioHeader";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { isAiConfigured } from "@/lib/ai";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  return (
    <div className="page-enter mx-auto w-full max-w-5xl px-4 py-5 sm:px-6">
      <StudioHeader
        icon="settings"
        eyebrow="Settings"
        title="Your workspace"
        body="Profile, appearance, subscription and the connection status of the AI engine behind every studio."
      />
      <SettingsPanel aiReady={isAiConfigured()} />
    </div>
  );
}
