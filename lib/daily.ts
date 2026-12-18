export const CHALLENGES = [
  {
    title: "Explain like I'm five",
    prompt: "Explain how large language models work to a curious 10-year-old, using one everyday analogy.",
    href: "/study?tool=tutor",
    xp: 15,
  },
  {
    title: "Sharpen a sentence",
    prompt: "Rewrite this sentence three ways — bolder, warmer, and more precise: 'We made some changes to the app to improve the experience.'",
    href: "/writing?tool=paraphrase",
    xp: 10,
  },
  {
    title: "Ship something small",
    prompt: "Generate a single-file HTML page for a personal countdown timer with a beautiful gradient background.",
    href: "/code?tool=website-starter",
    xp: 20,
  },
  {
    title: "Find the story",
    prompt: "Write a 300-word story that begins with: 'The elevator stopped on a floor that shouldn't exist.'",
    href: "/writing?tool=story",
    xp: 15,
  },
  {
    title: "Question everything",
    prompt: "Generate 5 exam-style questions on photosynthesis, mixing recall and application, with an answer key.",
    href: "/study?tool=questions",
    xp: 15,
  },
  {
    title: "Design a prompt",
    prompt: "Build a cinematic image prompt for a city that grows on the back of a giant turtle.",
    href: "/creative",
    xp: 15,
  },
  {
    title: "Plan tomorrow",
    prompt: "Build a realistic 8-hour day that protects two hours of deep work and includes one walk.",
    href: "/productivity?tool=daily-plan",
    xp: 10,
  },
];

export const SPARKS = [
  { text: "The best way to get a good idea is to get a lot of ideas.", author: "Linus Pauling" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "What we build is a conversation with our future selves.", author: "Nexus" },
  { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
  { text: "Attention is the rarest and purest form of generosity.", author: "Simone Weil" },
  { text: "You can't think your way into a new way of acting; you act your way into a new way of thinking.", author: "Jerry Sternin" },
  { text: "Slow is smooth, smooth is fast.", author: "Navy SEAL adage" },
];

function dayIndex(length: number) {
  const start = Date.UTC(2024, 0, 1);
  const days = Math.floor((Date.now() - start) / 86400000);
  return ((days % length) + length) % length;
}

export function challengeForToday() {
  return CHALLENGES[dayIndex(CHALLENGES.length)];
}

export function sparkForToday() {
  return SPARKS[dayIndex(SPARKS.length)];
}
