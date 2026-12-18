# Nexus AI — working notes

## Run it
```bash
docker compose -f docker-compose.base44.yml up -d --build   # first boot
docker compose -f docker-compose.base44.yml logs -f web     # dev server output
docker compose -f docker-compose.base44.yml restart web     # after dependency/compose changes
```
`web` runs `npm install` → `prisma db push` → `prisma generate` → `node scripts/seed.js` → `next dev`
on every container start, against a Postgres service named `db`. Dependencies live in the
`node_modules` named volume, so a `package.json` change needs `restart web` (or `up -d --force-recreate web`).

## Seeded accounts (only when `SEED_DEMO=1`, which compose sets)
- `demo@nexus.ai` / `demo1234` — PRO plan, sample conversations, tasks, habits, goals, a deck.
- `admin@nexus.ai` / `admin1234` — ADMIN, ULTIMATE plan (only account that can open `/admin`).
The first account ever registered also becomes ADMIN.

## AI is environment-gated on purpose
Every AI route (`/api/ai/*`) returns **503 `AI_NOT_CONFIGURED`** when no provider key is present.
There are no canned/fake responses anywhere — the UI shows a "connect the engine" state instead.
- `OPENAI_API_KEY` (or `AI_API_KEY`) — required for every AI feature.
- `AI_BASE_URL` — point at any OpenAI-compatible provider; `AI_MODEL_FAST|DEFAULT|SMART`,
  `AI_IMAGE_MODEL`, `AI_TTS_MODEL`, `AI_STT_MODEL` override model ids.
- `TAVILY_API_KEY` — optional; turns the Research lab's web grounding on.
- `GOOGLE_CLIENT_ID`/`SECRET` — optional Google sign-in (redirect: `/api/auth/google/callback`).
- `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` — optional; checkout returns a clear
  "not connected" message until they exist. Webhook: `POST /api/billing/webhook`.

Secrets arrive via `/run/base44/app.env` (last `env_file`, so it always wins over
`.env.base44-defaults`). Never put a user-supplied key under compose `environment:`.

## Layout that matters
- `lib/ai.ts` — provider client, normalised SSE (`delta`/`done`/`error`/`meta`), quota + model gating.
- `lib/tools.ts` — the single registry powering ~37 studio tools (`?tool=<id>` deep links).
- `lib/usage.ts` — plan quotas, `AiRun` logging, XP/streak side effects.
- `app/api/ai/*` — chat (conversation-aware), tool, json (quiz/flashcards/planner), image, speech, transcribe.
- `components/studio/StudioWorkbench.tsx` — shared streaming workbench used by five studios.
- Auth is a signed JWT cookie (`lib/auth.ts`); no external auth dependency for email/password.

## Quirks
- PDF text extraction (`lib/pdf.ts`) handles text-based PDFs only; scanned PDFs report
  "no readable text found" and the UI offers a paste-text fallback. No OCR.
- `next.config.ts` adds `allowedDevOrigins` only when `BASE44_PREVIEW_MODE === "1"`, so the
  sandbox proxy origin can load dev assets/HMR. Unset ⇒ default Next behaviour.
- Generated images are stored as base64 in Postgres and served per-user from `/api/images/[id]`
  (never public URLs).
- The dev server binds `0.0.0.0:3000`; only host port 3000 is published.

## Verify quickly
```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/            # landing
curl -s -c /tmp/c -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' -d '{"email":"demo@nexus.ai","password":"demo1234"}'
curl -s -b /tmp/c http://localhost:3000/api/me                              # session works
curl -s -b /tmp/c -X POST http://localhost:3000/api/ai/chat \
  -H 'Content-Type: application/json' -d '{"message":"hi"}'                 # 503 until a key exists
```
Every app route is under `app/(app)/*` behind the auth layout; `/admin` also requires `role = ADMIN`
(the page redirects and every `/api/admin/*` route returns 403 for non-admins).
