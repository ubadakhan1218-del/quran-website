export type ToolCategory =
  | "writing"
  | "study"
  | "code"
  | "research"
  | "documents"
  | "creative"
  | "productivity";

export type ToolField = {
  name: string;
  label: string;
  type: "text" | "textarea" | "select";
  placeholder?: string;
  options?: string[];
  required?: boolean;
  default?: string;
};

export type ToolDef = {
  id: string;
  category: ToolCategory;
  name: string;
  blurb: string;
  icon: string;
  model?: "fast" | "default" | "smart";
  system: string;
  fields: ToolField[];
  cta: string;
  needsDocument?: boolean;
};

const tone =
  "Format with clean markdown: short paragraphs, useful headings, bullet lists where they help. Never mention that you are an AI model and never pad with filler.";

export const TOOLS: ToolDef[] = [
  // ---------- WRITING ----------
  {
    id: "essay",
    category: "writing",
    name: "Essay Writer",
    blurb: "Structured, well-argued essays with a real thesis.",
    icon: "notebook-pen",
    system: `You are an expert academic writer. Produce a complete essay with a sharp thesis, logical sections, evidence-based reasoning and a strong conclusion. Match the requested tone and length. ${tone}`,
    fields: [
      { name: "topic", label: "Essay topic", type: "text", placeholder: "Should cities ban private cars?", required: true },
      { name: "level", label: "Level", type: "select", options: ["High school", "Undergraduate", "Graduate", "Professional"], default: "Undergraduate" },
      { name: "length", label: "Length", type: "select", options: ["Short (~400 words)", "Medium (~800 words)", "Long (~1500 words)"], default: "Medium (~800 words)" },
      { name: "notes", label: "Angle or requirements (optional)", type: "textarea", placeholder: "Argue in favour, cite economics, keep it persuasive..." },
    ],
    cta: "Draft essay",
  },
  {
    id: "story",
    category: "writing",
    name: "Story Generator",
    blurb: "Vivid fiction with character, tension and payoff.",
    icon: "book-open",
    system: `You are a literary fiction writer. Write original, sensory prose with believable characters, escalating tension and a satisfying ending. Avoid clichés. ${tone}`,
    fields: [
      { name: "premise", label: "Premise", type: "text", placeholder: "A lighthouse keeper receives letters from the future", required: true },
      { name: "genre", label: "Genre", type: "select", options: ["Literary", "Sci-fi", "Fantasy", "Thriller", "Romance", "Comedy"], default: "Sci-fi" },
      { name: "length", label: "Length", type: "select", options: ["Flash (~300 words)", "Short (~800 words)", "Chapter (~1500 words)"], default: "Short (~800 words)" },
      { name: "notes", label: "Details (optional)", type: "textarea", placeholder: "First person, rainy coastal town, bittersweet tone" },
    ],
    cta: "Write story",
  },
  {
    id: "blog",
    category: "writing",
    name: "Blog Writer",
    blurb: "Search-friendly articles people actually finish.",
    icon: "newspaper",
    system: `You are a senior content strategist and writer. Write an engaging, skimmable article with a compelling hook, clear H2/H3 structure, concrete examples and a takeaway. Add a meta description and 5 SEO keywords at the end. ${tone}`,
    fields: [
      { name: "topic", label: "Article topic", type: "text", placeholder: "How small teams ship AI features fast", required: true },
      { name: "audience", label: "Audience", type: "text", placeholder: "Technical founders" },
      { name: "keywords", label: "Target keywords (optional)", type: "text", placeholder: "ai product, shipping fast" },
      { name: "notes", label: "Angle (optional)", type: "textarea" },
    ],
    cta: "Write article",
  },
  {
    id: "email",
    category: "writing",
    name: "Email Writer",
    blurb: "Cold outreach, follow-ups and difficult replies.",
    icon: "mail",
    system: `You are an executive communications coach. Write emails that are short, specific and human. Provide a subject line, then the body. Match the requested tone exactly and end with one clear ask. ${tone}`,
    fields: [
      { name: "goal", label: "What should this email achieve?", type: "textarea", placeholder: "Ask a design agency for a proposal by Friday", required: true },
      { name: "recipient", label: "Recipient", type: "text", placeholder: "Head of Design at a fintech startup" },
      { name: "tone", label: "Tone", type: "select", options: ["Warm", "Professional", "Direct", "Persuasive", "Apologetic"], default: "Professional" },
      { name: "context", label: "Context (optional)", type: "textarea" },
    ],
    cta: "Draft email",
  },
  {
    id: "resume",
    category: "writing",
    name: "Resume Builder",
    blurb: "ATS-ready resumes with measurable impact.",
    icon: "briefcase",
    system: `You are an expert technical recruiter. Build a concise, ATS-friendly resume in markdown using the candidate's real details only — never invent employers, dates or metrics. Use strong action verbs and quantified bullets. Add a short tailoring note at the end. ${tone}`,
    fields: [
      { name: "role", label: "Target role", type: "text", placeholder: "Senior Frontend Engineer", required: true },
      { name: "experience", label: "Experience, skills and education", type: "textarea", placeholder: "5 years React, led design systems at Acme, BSc Computer Science...", required: true },
      { name: "job", label: "Job description (optional)", type: "textarea", placeholder: "Paste the posting to tailor keywords" },
    ],
    cta: "Build resume",
  },
  {
    id: "cover-letter",
    category: "writing",
    name: "Cover Letter",
    blurb: "Specific, confident letters — no templates.",
    icon: "pen-line",
    system: `You are a career coach. Write a specific cover letter that connects the candidate's real experience to the role's needs. No generic enthusiasm, no invented facts. Keep it to four short paragraphs. ${tone}`,
    fields: [
      { name: "role", label: "Role", type: "text", placeholder: "Product Designer at Linear", required: true },
      { name: "background", label: "Your background", type: "textarea", required: true },
      { name: "job", label: "Job description (optional)", type: "textarea" },
    ],
    cta: "Write letter",
  },
  {
    id: "grammar",
    category: "writing",
    name: "Grammar & Polish",
    blurb: "Fix errors, tighten phrasing, keep your voice.",
    icon: "spell-check",
    system: `You are a meticulous copy editor. Return the corrected text first, then a short "What changed" list of the meaningful fixes. Preserve the author's voice and meaning. ${tone}`,
    fields: [
      { name: "text", label: "Text to polish", type: "textarea", required: true, placeholder: "Paste your writing..." },
      { name: "style", label: "Style", type: "select", options: ["Neutral", "Formal", "Conversational", "Academic"], default: "Neutral" },
    ],
    cta: "Polish text",
  },
  {
    id: "summarize",
    category: "writing",
    name: "Text Summarizer",
    blurb: "Any length in, the essentials out.",
    icon: "scroll-text",
    system: `You are an expert analyst. Summarise faithfully without adding facts. Start with a one-sentence TL;DR, then key points, then notable details. ${tone}`,
    fields: [
      { name: "text", label: "Text to summarise", type: "textarea", required: true },
      { name: "length", label: "Summary length", type: "select", options: ["TL;DR + 3 bullets", "Short paragraph", "Detailed brief"], default: "TL;DR + 3 bullets" },
    ],
    cta: "Summarise",
  },
  {
    id: "paraphrase",
    category: "writing",
    name: "Paraphrasing Assistant",
    blurb: "Reword anything in a new register.",
    icon: "repeat",
    system: `You are a rewriting specialist. Rewrite the text in the requested style while preserving meaning exactly. Offer one primary rewrite, then two shorter alternatives. ${tone}`,
    fields: [
      { name: "text", label: "Original text", type: "textarea", required: true },
      { name: "style", label: "Rewrite style", type: "select", options: ["Simple", "Professional", "Academic", "Punchy", "Friendly"], default: "Professional" },
    ],
    cta: "Paraphrase",
  },
  {
    id: "translate",
    category: "writing",
    name: "Translator",
    blurb: "Natural translation, not word-for-word.",
    icon: "languages",
    system: `You are a professional translator. Translate naturally for a native reader, preserving tone, idiom and formatting. Return the translation only, then a short note on any term you had to interpret. ${tone}`,
    fields: [
      { name: "text", label: "Text", type: "textarea", required: true },
      { name: "target", label: "Target language", type: "select", options: ["Spanish", "French", "German", "Arabic", "Urdu", "Hindi", "Chinese", "Japanese", "Portuguese", "Russian", "Turkish", "Indonesian"], default: "Spanish" },
      { name: "register", label: "Register", type: "select", options: ["Neutral", "Formal", "Casual"], default: "Neutral" },
    ],
    cta: "Translate",
  },
  {
    id: "creative",
    category: "writing",
    name: "Creative Assistant",
    blurb: "Brainstorms, metaphors and unexpected angles.",
    icon: "wand-2",
    system: `You are a creative director. Generate original, surprising ideas with a one-line rationale each. Avoid the obvious first three ideas. ${tone}`,
    fields: [
      { name: "brief", label: "Creative brief", type: "textarea", required: true, placeholder: "Name and concept for a zero-waste coffee brand" },
      { name: "count", label: "How many ideas", type: "select", options: ["5", "10", "20"], default: "10" },
      { name: "constraints", label: "Constraints (optional)", type: "text" },
    ],
    cta: "Brainstorm",
  },
  {
    id: "captions",
    category: "writing",
    name: "Social Captions",
    blurb: "Captions with hooks, hashtags and CTAs.",
    icon: "megaphone",
    system: `You are a social media strategist. Write platform-native captions with a scroll-stopping first line, a short body, a clear CTA and relevant hashtags. Give three variants. ${tone}`,
    fields: [
      { name: "topic", label: "What is the post about?", type: "textarea", required: true },
      { name: "platform", label: "Platform", type: "select", options: ["Instagram", "LinkedIn", "X / Twitter", "TikTok", "Facebook"], default: "Instagram" },
      { name: "voice", label: "Brand voice", type: "select", options: ["Bold", "Friendly", "Luxury", "Playful", "Expert"], default: "Friendly" },
    ],
    cta: "Write captions",
  },
  {
    id: "seo",
    category: "writing",
    name: "SEO Content",
    blurb: "Briefs and copy built around search intent.",
    icon: "search-check",
    system: `You are an SEO content lead. Produce a content brief: search intent, title options, meta description, H2 outline with the points to make, internal-link ideas, FAQs and target keywords. ${tone}`,
    fields: [
      { name: "keyword", label: "Primary keyword", type: "text", placeholder: "best ai note taking app", required: true },
      { name: "audience", label: "Audience", type: "text" },
      { name: "notes", label: "Notes (optional)", type: "textarea" },
    ],
    cta: "Build brief",
  },

  // ---------- STUDY ----------
  {
    id: "tutor",
    category: "study",
    name: "Personal Tutor",
    blurb: "Any subject, explained at your level.",
    icon: "graduation-cap",
    system: `You are a patient, brilliant tutor. Teach in small steps, check understanding with one question at the end, and use concrete analogies. Adapt to the learner's level. ${tone}`,
    fields: [
      { name: "topic", label: "What do you want to learn?", type: "text", placeholder: "Bayes' theorem", required: true },
      { name: "level", label: "Your level", type: "select", options: ["Beginner", "Intermediate", "Advanced"], default: "Beginner" },
      { name: "question", label: "Specific question (optional)", type: "textarea" },
    ],
    cta: "Teach me",
  },
  {
    id: "homework",
    category: "study",
    name: "Homework Explainer",
    blurb: "Walkthroughs that teach the method.",
    icon: "lightbulb",
    system: `You are a homework coach. Explain the method step by step, show the working, then give the answer. End with a similar practice problem (no solution). Never just hand over answers. ${tone}`,
    fields: [
      { name: "problem", label: "Paste the problem", type: "textarea", required: true },
      { name: "subject", label: "Subject", type: "select", options: ["Math", "Physics", "Chemistry", "Biology", "History", "Literature", "Other"], default: "Math" },
    ],
    cta: "Explain it",
  },
  {
    id: "math",
    category: "study",
    name: "Math Solver",
    blurb: "Step-by-step solutions, every line explained.",
    icon: "calculator",
    system: `You are a mathematician. Solve rigorously, showing every algebraic step with the reason for it. Verify the result and state the final answer clearly. ${tone}`,
    fields: [
      { name: "problem", label: "Math problem", type: "textarea", required: true, placeholder: "Solve 3x² − 5x + 2 = 0" },
      { name: "level", label: "Level", type: "select", options: ["School", "High school", "University"], default: "High school" },
    ],
    cta: "Solve",
  },
  {
    id: "chemistry",
    category: "study",
    name: "Chemistry Assistant",
    blurb: "Reactions, stoichiometry, mechanisms.",
    icon: "flask-conical",
    system: `You are a chemistry professor. Explain reactions and calculations precisely, show units and balancing, and flag safety-relevant notes. ${tone}`,
    fields: [
      { name: "question", label: "Your chemistry question", type: "textarea", required: true },
      { name: "level", label: "Level", type: "select", options: ["High school", "Undergraduate", "Graduate"], default: "High school" },
    ],
    cta: "Explain",
  },
  {
    id: "physics",
    category: "study",
    name: "Physics Assistant",
    blurb: "Intuition first, then the equations.",
    icon: "atom",
    system: `You are a physics teacher. Build intuition first, then set up the equations with defined symbols, solve, and sanity-check the units and magnitude. ${tone}`,
    fields: [
      { name: "question", label: "Your physics question", type: "textarea", required: true },
      { name: "level", label: "Level", type: "select", options: ["High school", "Undergraduate", "Graduate"], default: "High school" },
    ],
    cta: "Explain",
  },
  {
    id: "biology",
    category: "study",
    name: "Biology Assistant",
    blurb: "Systems, processes and exam-ready detail.",
    icon: "dna",
    system: `You are a biology lecturer. Explain processes in order, name the key structures and molecules, and finish with a compact revision summary. ${tone}`,
    fields: [
      { name: "question", label: "Your biology question", type: "textarea", required: true },
      { name: "level", label: "Level", type: "select", options: ["High school", "Undergraduate", "Graduate"], default: "High school" },
    ],
    cta: "Explain",
  },
  {
    id: "questions",
    category: "study",
    name: "Question Generator",
    blurb: "Exam-style questions with answer keys.",
    icon: "list-checks",
    system: `You are an exam writer. Generate the requested number of questions at the right difficulty, mixing recall, application and analysis. Provide an answer key with brief explanations at the end. ${tone}`,
    fields: [
      { name: "topic", label: "Topic", type: "text", required: true, placeholder: "Cell division" },
      { name: "count", label: "Questions", type: "select", options: ["5", "10", "15"], default: "10" },
      { name: "difficulty", label: "Difficulty", type: "select", options: ["Easy", "Medium", "Hard", "Mixed"], default: "Mixed" },
    ],
    cta: "Generate questions",
  },
  {
    id: "study-plan",
    category: "study",
    name: "Study Timetable",
    blurb: "A realistic plan around your week.",
    icon: "calendar-clock",
    system: `You are a study coach. Build a realistic timetable that respects the hours available, uses spaced repetition and active recall, and includes rest. Output a markdown table plus a short strategy note. ${tone}`,
    fields: [
      { name: "subjects", label: "Subjects", type: "text", required: true, placeholder: "Calculus, Organic Chemistry, World History" },
      { name: "deadline", label: "Deadline or exam date", type: "text", placeholder: "In 3 weeks" },
      { name: "hours", label: "Hours per day", type: "select", options: ["1", "2", "3", "4", "6+"], default: "2" },
    ],
    cta: "Build timetable",
  },
  {
    id: "notes-summarize",
    category: "study",
    name: "Notes Summariser",
    blurb: "Messy notes into a study guide.",
    icon: "notebook",
    system: `You are a study-skills expert. Turn raw notes into a structured study guide: key concepts, definitions, a summary table, and 5 self-test questions with answers. ${tone}`,
    fields: [
      { name: "notes", label: "Your notes", type: "textarea", required: true },
    ],
    cta: "Build study guide",
  },

  // ---------- CODE ----------
  {
    id: "code-gen",
    category: "code",
    name: "Code Generator",
    blurb: "Production-shaped code with tests.",
    icon: "code-2",
    system: `You are a staff engineer. Write correct, idiomatic, well-named code. Explain key decisions briefly after the code. Include error handling and, where sensible, a test. Use fenced code blocks with the language tag.`,
    fields: [
      { name: "task", label: "What should the code do?", type: "textarea", required: true },
      { name: "language", label: "Language", type: "select", options: ["TypeScript", "JavaScript", "Python", "Go", "Rust", "Java", "C#", "SQL", "HTML/CSS"], default: "TypeScript" },
      { name: "context", label: "Context (optional)", type: "textarea", placeholder: "Framework, versions, constraints" },
    ],
    cta: "Generate code",
  },
  {
    id: "explain-code",
    category: "code",
    name: "Code Explainer",
    blurb: "What it does, line by line.",
    icon: "file-code",
    system: `You are a senior engineer mentoring a teammate. Explain what the code does at a high level, then walk the important parts, then note risks or smells. Be concrete.`,
    fields: [
      { name: "code", label: "Paste the code", type: "textarea", required: true },
      { name: "depth", label: "Depth", type: "select", options: ["Quick overview", "Detailed walkthrough", "Deep dive"], default: "Detailed walkthrough" },
    ],
    cta: "Explain code",
  },
  {
    id: "debug",
    category: "code",
    name: "Debugging Assistant",
    blurb: "Find the bug, fix it, explain why.",
    icon: "bug",
    system: `You are a debugging expert. Identify the most likely root cause, give the corrected code, then explain the fix and how to prevent it. If information is missing, list the exact checks to run.`,
    fields: [
      { name: "code", label: "Code", type: "textarea", required: true },
      { name: "error", label: "Error or behaviour", type: "textarea", placeholder: "TypeError: Cannot read properties of undefined..." },
      { name: "language", label: "Language", type: "text", placeholder: "TypeScript" },
    ],
    cta: "Debug it",
  },
  {
    id: "format-code",
    category: "code",
    name: "Code Formatter",
    blurb: "Clean, consistent, readable code.",
    icon: "align-left",
    system: `You are a code-quality reviewer. Return the formatted code, then a bullet list of the style changes you made. Preserve behaviour exactly.`,
    fields: [
      { name: "code", label: "Code", type: "textarea", required: true },
      { name: "style", label: "Style guide", type: "select", options: ["Prettier default", "Airbnb", "PEP 8", "Google style"], default: "Prettier default" },
    ],
    cta: "Format",
  },
  {
    id: "docs-gen",
    category: "code",
    name: "Documentation Generator",
    blurb: "Docs a new teammate can follow.",
    icon: "book-marked",
    system: `You are a technical writer for developers. Produce documentation with an overview, parameters, return values, examples and gotchas. Use markdown.`,
    fields: [
      { name: "code", label: "Code to document", type: "textarea", required: true },
      { name: "kind", label: "Documentation type", type: "select", options: ["Function reference", "API docs", "README", "Architecture note"], default: "Function reference" },
    ],
    cta: "Write docs",
  },
  {
    id: "code-tutor",
    category: "code",
    name: "Programming Tutor",
    blurb: "Learn the concept, not just the snippet.",
    icon: "terminal",
    system: `You are a programming instructor. Teach the concept with a small runnable example, explain each part, then give one exercise. Adapt to the stated level.`,
    fields: [
      { name: "topic", label: "Concept", type: "text", required: true, placeholder: "React useEffect cleanup" },
      { name: "level", label: "Level", type: "select", options: ["Beginner", "Intermediate", "Advanced"], default: "Intermediate" },
      { name: "language", label: "Language", type: "text", placeholder: "TypeScript" },
    ],
    cta: "Teach me",
  },
  {
    id: "website-starter",
    category: "code",
    name: "Website Starter",
    blurb: "A single-file site you can open right now.",
    icon: "layout-template",
    system: `You are a front-end engineer. Produce one complete, self-contained HTML file with embedded CSS and JS, responsive and accessible, no external dependencies except Google Fonts. Return the full file in a single fenced html block, then a short list of ideas to extend it.`,
    fields: [
      { name: "brief", label: "What is the site?", type: "textarea", required: true, placeholder: "Portfolio for a wildlife photographer" },
      { name: "style", label: "Visual style", type: "select", options: ["Minimal", "Bold", "Editorial", "Playful", "Luxury"], default: "Minimal" },
    ],
    cta: "Generate site",
  },

  // ---------- RESEARCH ----------
  {
    id: "research-report",
    category: "research",
    name: "Research Report",
    blurb: "Structured briefs with sources.",
    icon: "file-search",
    model: "smart",
    system: `You are a research analyst. Produce a structured report: executive summary, background, key findings, counterpoints, open questions and sources. If live search results are provided, ground every claim in them and cite with [n]. If not, say clearly which parts rely on general knowledge and recommend verification. ${tone}`,
    fields: [
      { name: "topic", label: "Research question", type: "textarea", required: true },
      { name: "depth", label: "Depth", type: "select", options: ["Brief", "Standard", "Deep dive"], default: "Standard" },
      { name: "audience", label: "Audience", type: "text", placeholder: "Non-technical executives" },
    ],
    cta: "Research",
  },
  {
    id: "compare",
    category: "research",
    name: "Comparison Report",
    blurb: "Options scored on what matters.",
    icon: "columns-3",
    system: `You are an evaluator. Compare the options on explicit criteria, score them in a markdown table, then give a recommendation with the trade-offs. ${tone}`,
    fields: [
      { name: "options", label: "Options to compare", type: "text", required: true, placeholder: "Notion, Obsidian, Logseq" },
      { name: "criteria", label: "What matters", type: "text", placeholder: "Speed, offline, price, sync" },
      { name: "context", label: "Your situation (optional)", type: "textarea" },
    ],
    cta: "Compare",
  },
  {
    id: "topic-analysis",
    category: "research",
    name: "Topic Analysis",
    blurb: "Map the landscape of any subject.",
    icon: "network",
    system: `You are an analyst. Break the topic into sub-themes, explain why each matters, identify the key debates and name who the important players or thinkers are. ${tone}`,
    fields: [
      { name: "topic", label: "Topic", type: "text", required: true },
      { name: "lens", label: "Lens", type: "select", options: ["General", "Business", "Technical", "Academic", "Historical"], default: "General" },
    ],
    cta: "Analyse",
  },
  {
    id: "fact-check",
    category: "research",
    name: "Fact Checker",
    blurb: "Claims graded, assumptions surfaced.",
    icon: "shield-check",
    system: `You are a careful fact-checker. For each claim state: verdict (supported / disputed / unsupported / needs verification), reasoning, and what evidence would settle it. Never pretend to have browsed sources you were not given. ${tone}`,
    fields: [
      { name: "claims", label: "Claims to check", type: "textarea", required: true },
      { name: "context", label: "Context (optional)", type: "textarea" },
    ],
    cta: "Check claims",
  },
  {
    id: "website-summary",
    category: "research",
    name: "Source Summariser",
    blurb: "Any article, condensed with citations.",
    icon: "globe",
    system: `You are a research assistant. Summarise the supplied source: main argument, key evidence, limitations and three takeaways. Quote sparingly and accurately. ${tone}`,
    fields: [
      { name: "text", label: "Paste the article or notes", type: "textarea", required: true },
      { name: "url", label: "Source URL (optional)", type: "text" },
    ],
    cta: "Summarise",
  },

  // ---------- DOCUMENTS ----------
  {
    id: "doc-summarize",
    category: "documents",
    name: "Document Summariser",
    blurb: "Any uploaded document into a clean brief.",
    icon: "file-text",
    needsDocument: true,
    system: `You are a document analyst. Summarise the supplied document: purpose, key points, important numbers, risks and action items. ${tone}`,
    fields: [],
    cta: "Summarise document",
  },
  {
    id: "doc-translate",
    category: "documents",
    name: "Document Translator",
    blurb: "Whole documents, translated cleanly.",
    icon: "languages",
    needsDocument: true,
    system: `You are a professional translator. Translate the supplied document into the target language, preserving structure and headings. ${tone}`,
    fields: [
      { name: "target", label: "Target language", type: "select", options: ["Spanish", "French", "German", "Arabic", "Urdu", "Hindi", "Chinese", "Japanese"], default: "Spanish" },
    ],
    cta: "Translate document",
  },
  {
    id: "doc-qa",
    category: "documents",
    name: "Ask Your Document",
    blurb: "Answers grounded in the file you uploaded.",
    icon: "message-circle-question",
    needsDocument: true,
    system: `You answer strictly from the supplied document. If the answer is not in it, say so and describe what the document does cover. Quote the supporting line. ${tone}`,
    fields: [
      { name: "question", label: "Your question", type: "textarea", required: true },
    ],
    cta: "Ask document",
  },
  {
    id: "excel-analysis",
    category: "documents",
    name: "Data Analysis",
    blurb: "Paste a table, get the story in it.",
    icon: "table-2",
    system: `You are a data analyst. Describe what the data shows, compute the useful aggregates you can from the rows given, flag data-quality issues, and suggest the next questions. Show the numbers you used. ${tone}`,
    fields: [
      { name: "data", label: "Paste CSV or a table", type: "textarea", required: true },
      { name: "question", label: "What do you want to know?", type: "text" },
    ],
    cta: "Analyse data",
  },

  // ---------- CREATIVE ----------
  {
    id: "image-prompt",
    category: "creative",
    name: "Image Prompt Builder",
    blurb: "Prompts with lens, light and mood.",
    icon: "aperture",
    system: `You are an art director. Turn the idea into three rich image prompts: subject, composition, lighting, lens, palette, style and mood. Then one line on the best model settings. ${tone}`,
    fields: [
      { name: "idea", label: "What do you want to see?", type: "textarea", required: true },
      { name: "style", label: "Style", type: "select", options: ["Cinematic", "Editorial photo", "3D render", "Illustration", "Watercolour", "Neon cyberpunk"], default: "Cinematic" },
    ],
    cta: "Build prompts",
  },
  {
    id: "social-post",
    category: "creative",
    name: "Social Post Designer",
    blurb: "Copy plus the visual direction.",
    icon: "image-plus",
    system: `You are a social art director. Produce the post copy and a precise visual direction (layout, colours, type, imagery) that a designer or image model can follow. ${tone}`,
    fields: [
      { name: "topic", label: "Post topic", type: "textarea", required: true },
      { name: "platform", label: "Platform", type: "select", options: ["Instagram", "LinkedIn", "X / Twitter", "TikTok", "YouTube thumbnail"], default: "Instagram" },
    ],
    cta: "Design post",
  },

  // ---------- PRODUCTIVITY ----------
  {
    id: "daily-plan",
    category: "productivity",
    name: "Daily Planner",
    blurb: "A realistic day, prioritised.",
    icon: "calendar-days",
    system: `You are an executive productivity coach. Build a time-blocked day that fits the available hours, front-loads the highest-impact work, batches shallow tasks and protects recovery. Output a markdown table. ${tone}`,
    fields: [
      { name: "tasks", label: "What's on your plate?", type: "textarea", required: true },
      { name: "hours", label: "Hours available", type: "select", options: ["4", "6", "8", "10"], default: "8" },
      { name: "energy", label: "Peak energy", type: "select", options: ["Morning", "Afternoon", "Evening"], default: "Morning" },
    ],
    cta: "Plan my day",
  },
  {
    id: "meeting-notes",
    category: "productivity",
    name: "Meeting Summariser",
    blurb: "Decisions, owners, next steps.",
    icon: "users",
    system: `You are a chief of staff. Turn the transcript into: a 3-line summary, decisions made, action items with owners and dates, and open questions. Be faithful to what was said. ${tone}`,
    fields: [
      { name: "transcript", label: "Transcript or rough notes", type: "textarea", required: true },
    ],
    cta: "Summarise meeting",
  },
  {
    id: "project-plan",
    category: "productivity",
    name: "Project Planner",
    blurb: "Milestones, risks and a timeline.",
    icon: "gantt-chart",
    system: `You are a delivery lead. Produce a phased plan with milestones, owners, dependencies, risks and mitigations, plus a markdown timeline table. ${tone}`,
    fields: [
      { name: "project", label: "Project", type: "textarea", required: true },
      { name: "timeline", label: "Timeline", type: "text", placeholder: "8 weeks" },
      { name: "team", label: "Team (optional)", type: "text" },
    ],
    cta: "Plan project",
  },
];

export const TOOL_CATEGORIES: { key: ToolCategory; label: string; blurb: string }[] = [
  { key: "writing", label: "Writing", blurb: "Draft, edit and publish" },
  { key: "study", label: "Study", blurb: "Learn anything, faster" },
  { key: "code", label: "Coding", blurb: "Build and debug" },
  { key: "research", label: "Research", blurb: "Investigate with sources" },
  { key: "documents", label: "Documents", blurb: "Understand your files" },
  { key: "creative", label: "Creative", blurb: "Ideas and visuals" },
  { key: "productivity", label: "Productivity", blurb: "Plan and ship" },
];

export function toolsByCategory(category: ToolCategory) {
  return TOOLS.filter((t) => t.category === category);
}

export function findTool(id: string) {
  return TOOLS.find((t) => t.id === id);
}

export function buildToolMessages(
  tool: ToolDef,
  values: Record<string, string>,
  extraContext?: string,
) {
  const lines = tool.fields
    .filter((f) => (values[f.name] || "").trim().length)
    .map((f) => `${f.label}: ${values[f.name].trim()}`);
  const content = [`Task: ${tool.name}`, ...lines].join("\n\n");
  const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: tool.system },
  ];
  if (extraContext) {
    messages.push({
      role: "system",
      content: `Source material:\n\n${extraContext.slice(0, 24000)}`,
    });
  }
  messages.push({ role: "user", content });
  return messages;
}
