import { StudioHeader } from "@/components/studio/StudioHeader";
import { QuranStudio } from "@/components/quran/QuranStudio";

export const dynamic = "force-dynamic";

export default function QuranPage() {
  return (
    <div className="page-enter mx-auto w-full max-w-7xl px-4 py-5 sm:px-6">
      <StudioHeader
        icon="book-open"
        eyebrow="Quran Studio"
        title="Read and listen to the whole Quran."
        body="All 114 surahs with Arabic text, English translation and verse-by-verse recitation. Bookmark verses, keep notes and pick up where you left off."
      />
      <QuranStudio />
    </div>
  );
}
