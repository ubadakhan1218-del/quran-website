// Pure helpers safe to import from client components (no Prisma).

export type AchievementDef = {
  code: string;
  name: string;
  description: string;
  icon: string;
};

export const ACHIEVEMENTS: AchievementDef[] = [
  { code: "first-spark", name: "First Spark", description: "Run your first AI generation", icon: "sparkles" },
  { code: "conversationalist", name: "Conversationalist", description: "Send 25 messages in chat", icon: "messages-square" },
  { code: "maker", name: "Maker", description: "Generate your first image", icon: "image" },
  { code: "scholar", name: "Scholar", description: "Create a flashcard deck", icon: "graduation-cap" },
  { code: "quiz-master", name: "Quiz Master", description: "Score 80% or higher on a quiz", icon: "trophy" },
  { code: "organizer", name: "Organizer", description: "Complete 10 tasks", icon: "check-circle-2" },
  { code: "streak-3", name: "On a Roll", description: "Keep a 3-day streak", icon: "flame" },
  { code: "streak-7", name: "Unstoppable", description: "Keep a 7-day streak", icon: "zap" },
  { code: "level-5", name: "Ascendant", description: "Reach level 5", icon: "rocket" },
  { code: "explorer", name: "Explorer", description: "Use five different studios", icon: "compass" },
];

export const LEVEL_SPAN = 120;

export function levelInfo(xp: number) {
  const level = Math.floor(xp / LEVEL_SPAN) + 1;
  const into = xp % LEVEL_SPAN;
  return {
    level,
    into,
    span: LEVEL_SPAN,
    pct: Math.round((into / LEVEL_SPAN) * 100),
    nextAt: level * LEVEL_SPAN,
  };
}
