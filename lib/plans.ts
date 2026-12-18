export type PlanKey = "FREE" | "STARTER" | "PRO" | "ULTIMATE";

export type Plan = {
  key: PlanKey;
  name: string;
  price: number;
  tagline: string;
  dailyRuns: number;
  models: string[];
  highlight?: boolean;
  features: string[];
};

export const PLANS: Record<PlanKey, Plan> = {
  FREE: {
    key: "FREE",
    name: "Free",
    price: 0,
    tagline: "Explore the whole platform",
    dailyRuns: 20,
    models: ["fast"],
    features: [
      "20 AI runs per day",
      "Aurora Flash model",
      "Chat with memory",
      "Writing & study tools",
      "Productivity workspace",
    ],
  },
  STARTER: {
    key: "STARTER",
    name: "Starter",
    price: 9,
    tagline: "For everyday creators",
    dailyRuns: 200,
    models: ["fast", "default"],
    features: [
      "200 AI runs per day",
      "Aurora Core model",
      "Creative image studio",
      "Document understanding",
      "Voice lab (TTS + STT)",
    ],
  },
  PRO: {
    key: "PRO",
    name: "Pro",
    price: 24,
    tagline: "For serious builders",
    dailyRuns: 1000,
    models: ["fast", "default", "smart"],
    highlight: true,
    features: [
      "1,000 AI runs per day",
      "Aurora Prime reasoning",
      "Priority streaming",
      "Research with citations",
      "Advanced analytics",
    ],
  },
  ULTIMATE: {
    key: "ULTIMATE",
    name: "Ultimate",
    price: 59,
    tagline: "Everything, unlocked",
    dailyRuns: 100000,
    models: ["fast", "default", "smart"],
    features: [
      "Effectively unlimited AI runs",
      "Every model, every studio",
      "Multi-tool workflows",
      "Custom assistant personality",
      "Early access features",
    ],
  },
};

export const PLAN_ORDER: PlanKey[] = ["FREE", "STARTER", "PRO", "ULTIMATE"];

export function getPlan(key: string | null | undefined): Plan {
  return PLANS[(key as PlanKey) in PLANS ? (key as PlanKey) : "FREE"];
}

export function canUseModel(plan: string, modelId: string) {
  return getPlan(plan).models.includes(modelId);
}
