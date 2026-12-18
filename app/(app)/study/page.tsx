import { StudioHeader } from "@/components/studio/StudioHeader";
import { StudyStudio } from "@/components/studio/StudyStudio";
import { toolsByCategory } from "@/lib/tools";

export const dynamic = "force-dynamic";

export default async function StudyPage({
  searchParams,
}: {
  searchParams: Promise<{ tool?: string }>;
}) {
  const { tool } = await searchParams;
  const tools = toolsByCategory("study");

  return (
    <div className="page-enter mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <StudioHeader
        icon="graduation-cap"
        eyebrow="Study center"
        title="Learn it properly"
        body="A tutor for every subject, generated quizzes with explanations, flashcard decks you can save, and progress you can actually see."
      />
      <StudyStudio tools={tools} initialId={tool} />
    </div>
  );
}
