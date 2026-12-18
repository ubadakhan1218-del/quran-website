import { Suspense } from "react";
import { isAiConfigured, modelCatalog } from "@/lib/ai";
import { ChatWorkspace } from "@/components/chat/ChatWorkspace";

export const dynamic = "force-dynamic";

export default function ChatPage() {
  const models = modelCatalog().map(({ id, label, blurb, minPlan }) => ({
    id,
    label,
    blurb,
    minPlan,
  }));
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100dvh-3.5rem)] items-center justify-center">
          <span className="text-[0.8rem] text-[rgb(var(--soft))]">Loading chat…</span>
        </div>
      }
    >
      <ChatWorkspace models={models} aiReady={isAiConfigured()} />
    </Suspense>
  );
}
