const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  if (process.env.SEED_DEMO !== "1") {
    console.log("seed: SEED_DEMO not set, skipping");
    return;
  }

  const demoEmail = "demo@nexus.ai";
  const demo = await prisma.user.findUnique({ where: { email: demoEmail } });

  const demoUser =
    demo ||
    (await prisma.user.create({
      data: {
        email: demoEmail,
        name: "Demo Explorer",
        passwordHash: await bcrypt.hash("demo1234", 10),
        plan: "PRO",
        xp: 268,
        streak: 4,
        assistantName: "Nova",
        assistantPersona:
          "Warm, sharp and concise. Explains ideas clearly, keeps answers practical and asks one good follow-up question.",
      },
    }));

  const adminEmail = "admin@nexus.ai";
  const admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: "Nexus Admin",
        passwordHash: await bcrypt.hash("admin1234", 10),
        role: "ADMIN",
        plan: "ULTIMATE",
        xp: 920,
        streak: 12,
      },
    });
  }

  const existingConversations = await prisma.conversation.count({
    where: { userId: demoUser.id },
  });

  if (existingConversations === 0) {
    const chat = await prisma.conversation.create({
      data: {
        userId: demoUser.id,
        title: "Launch plan for a solo SaaS",
        folder: "Work",
        model: "default",
        pinned: true,
      },
    });
    await prisma.message.createMany({
      data: [
        {
          conversationId: chat.id,
          userId: demoUser.id,
          role: "user",
          content: "I'm launching a solo SaaS in 6 weeks. Where do I start?",
        },
        {
          conversationId: chat.id,
          userId: demoUser.id,
          role: "assistant",
          content:
            "Six weeks is enough if you protect the order of operations.\n\n**1. Week 1 — narrow the promise.** One sentence: who it is for and what changes for them. If you can't say it in a sentence, the landing page won't convert.\n\n**2. Week 2 — build the smallest honest version.** One core loop, no dashboards, no settings page. Ship it to 5 people.\n\n**3. Weeks 3-4 — talk to those 5 people.** Watch them use it. Every hesitation is a roadmap item.\n\n**4. Week 5 — pricing and onboarding.** Charge from day one; free users who never pay still teach you nothing about willingness to pay.\n\n**5. Week 6 — launch where your users already are.** One channel, done properly.\n\nWhat does the product actually do?",
        },
      ],
    });

    await prisma.conversation.create({
      data: {
        userId: demoUser.id,
        title: "Explain vector databases simply",
        folder: "Learning",
        model: "fast",
      },
    });
  }

  const taskCount = await prisma.task.count({ where: { userId: demoUser.id } });
  if (taskCount === 0) {
    await prisma.task.createMany({
      data: [
        { userId: demoUser.id, title: "Draft launch landing page", project: "Launch", priority: "high", dueAt: new Date(Date.now() + 86400000) },
        { userId: demoUser.id, title: "Record 2-minute demo video", project: "Launch", priority: "medium" },
        { userId: demoUser.id, title: "Review onboarding emails", project: "Growth", priority: "low" },
        { userId: demoUser.id, title: "Ship the changelog page", project: "Product", priority: "medium", done: true },
      ],
    });
  }

  const habitCount = await prisma.habit.count({ where: { userId: demoUser.id } });
  if (habitCount === 0) {
    await prisma.habit.createMany({
      data: [
        { userId: demoUser.id, name: "Deep work — 90 min", icon: "brain", streak: 3, bestStreak: 6 },
        { userId: demoUser.id, name: "Read 10 pages", icon: "book-open", streak: 5, bestStreak: 9 },
        { userId: demoUser.id, name: "Evening walk", icon: "compass", streak: 1, bestStreak: 4 },
      ],
    });
  }

  const goalCount = await prisma.goal.count({ where: { userId: demoUser.id } });
  if (goalCount === 0) {
    await prisma.goal.createMany({
      data: [
        { userId: demoUser.id, title: "Reach 100 paying users", target: 100, current: 34 },
        { userId: demoUser.id, title: "Publish 20 articles", target: 20, current: 12 },
      ],
    });
  }

  const noteCount = await prisma.note.count({ where: { userId: demoUser.id } });
  if (noteCount === 0) {
    await prisma.note.create({
      data: {
        userId: demoUser.id,
        title: "Launch positioning notes",
        content:
          "The promise: 'Ship your first AI feature in a weekend.'\n\n- Audience: solo founders and small product teams\n- Proof: one working demo, not a deck\n- Objection: 'my data isn't safe' → answer with a clear data policy",
        tags: "launch,positioning",
      },
    });
  }

  const deckCount = await prisma.deck.count({ where: { userId: demoUser.id } });
  if (deckCount === 0) {
    await prisma.deck.create({
      data: {
        userId: demoUser.id,
        title: "Product metrics basics",
        topic: "Product metrics",
        cards: [
          { front: "What is activation?", back: "The moment a new user first experiences the core value of the product." },
          { front: "What is retention?", back: "The share of users who come back and keep using the product over time." },
          { front: "What is a leading indicator?", back: "A metric that moves before revenue and predicts it, such as weekly active teams." },
        ],
      },
    });
  }

  console.log("seed: demo data ready");
}

main()
  .catch((err) => {
    console.error("seed failed", err);
    process.exitCode = 0;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
