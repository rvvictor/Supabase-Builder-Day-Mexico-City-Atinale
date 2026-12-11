# TASKS · stateless backlog

State lives on the `claims` branch (`uak status`); this file holds only tasks. Source: `IDEA.md` §4, `docs/BLUEPRINT.md`.
Stack: Next.js App Router at the repo root (`src/app/`), Supabase (Postgres + RLS + RPC, Auth anonymous, Realtime, Edge Functions), Vercel. Tests: Vitest with Fakes for Supabase and Claude.
Short event (1 h 30 min): 2 agents (victor-1, victor-r) build and review each other; 2 tasks per agent, wave 1 = ATI-001 + ATI-002.

## ATI-001 · Setup + contract: Next.js app, Supabase schema with RLS and RPC, deploy on Vercel

- **Type:** setup
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1 · `IDEA.md` §6 · `docs/BLUEPRINT.md` §Modelo de datos y RLS, §Funciones RPC
- **Depends on:** None
- **Paths:** package.json, package-lock.json, next.config.ts, tsconfig.json, vitest.config.ts, vercel.json, .gitignore, src/app/page.tsx, src/lib/supabase/, src/lib/types.ts, src/lib/fakes/, supabase/, tests/contract.test.ts, .uak/bin/smoke-project, .uak/bin/.smoke-project.provenance
- **Freeze-Allowed:** no
- **Acceptance:**
  - Recipe: detail · Hero: placeholder home that links to "Crear caso" (restyled by ATI-002)
  - Next.js app boots and `/` answers 200; every foreseeable dependency is installed at once (`@supabase/supabase-js`, `@supabase/ssr`, `qrcode.react`, `vitest`, `@playwright/test`)
  - `supabase/migrations/0001_base.sql` holds the blueprint's tables, RLS for owner/agent/recipient and the RPCs (`create_case`, `join_case`, `get_quiz_round`, `answer_round`, `thermometer`); `supabase/seed.sql` preloads 6 clues from 3 fake agents marked `demo_data: true`
  - `src/lib/types.ts` exports the row and RPC types; `src/lib/fakes/` has a FakeSupabase and a FakeClaude the feature tasks test against
  - Vercel deploy files written with read `bash .uak/bin/uak deploy --write`; smoke recorded with read `bash .uak/bin/uak init-smoke` and committed
  - One task on purpose: in a 90-min event, setup and contract are merged so the skeleton deploys at the first merge
  - Keys only in `.env.local` (git-ignored); the Claude key is an Edge Function secret, never in the client
  - `bash .uak/bin/smoke` exits 0
- **Tests:** seed_has_six_clues_from_three_agents, seed_clues_are_marked_demo_data, fake_supabase_hides_clues_from_recipient, fake_claude_returns_five_candidates
- **Verify:** `npm run build && npx vitest run tests/contract.test.ts`
- **Next step:** `npx create-next-app@latest . --ts --app --src-dir --eslint --tailwind --use-npm --yes`, then paste the blueprint SQL into `supabase/migrations/0001_base.sql`

## ATI-002 · Design lock: festive detective board, UI kit and three locked screens

- **Type:** setup
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1 · `IDEA.md` §0, §4
- **Depends on:** None
- **Paths:** web/DESIGN.md, web/public/design-lock/, src/app/globals.css, src/app/layout.tsx, src/components/ui/
- **Freeze-Allowed:** no
- **Acceptance:**
  - Run with `/uak-design-lock`: the human picks the direction from screenshots
  - `web/DESIGN.md` has the recipe table for the board (dashboard), the agent form (flow) and the quiz (flow); tokens in `src/app/globals.css`, UI kit in `src/components/ui/`, shell in `src/app/layout.tsx`
  - Three locked screens at 1280 and 390 in `web/public/design-lock/screens/`
- **Test-First: no (design lock: screenshots and a design-critic verdict, no behavior to test)**
- **Verify:** `test -s web/DESIGN.md && ls web/public/design-lock/screens/*-1280.png && bash .uak/bin/uak lint`
- **Next step:** `/uak-design-lock` with Victor; until ATI-001 lands, render the screens as static pages under `web/public/design-lock/`

## ATI-003 · Live detective board: create a case, agent link + QR, clues appear live with active agents

- **Type:** feature
- **Priority:** P0
- **Estimate:** 40 min
- **Rubric / Spec:** C1 · `IDEA.md` §4 steps 1–2
- **Depends on:** ATI-001, ATI-002
- **Uses contract:** ATI-001
- **Paths:** src/app/caso/, src/app/agente/, src/features/board/, tests/board.test.ts
- **Freeze-Allowed:** no
- **Acceptance:**
  - Recipe: dashboard · Hero: live clue board with the big "Sé agente" QR
  - The owner creates a case (anonymous sign-in, RPC `create_case`) and sees the agent link and a big QR
  - An agent opens the link without an account, joins (`join_case`) and drops a text clue; it appears on the owner's board without reloading (Realtime Postgres Changes)
  - The board shows "N agentes aportando ahora" from Realtime Presence
  - An agent sees only their own clues
  - `bash .uak/bin/smoke` exits 0
- **Tests:** owner_creates_case_and_gets_agent_link, agent_joins_by_link_without_account, new_clue_appears_on_owner_board, agent_sees_only_own_clues, presence_counts_active_agents
- **Verify:** `npx vitest run tests/board.test.ts`
- **Next step:** write `tests/board.test.ts` against `src/lib/fakes/` FakeSupabase, then `src/features/board/useCaseBoard.ts`

## ATI-004 · Candidates + blind quiz: 5 justified gifts, disguised quiz, live ranking, RLS proof

- **Type:** feature
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** C1 · `IDEA.md` §4 steps 3–6 (the wow)
- **Depends on:** ATI-001, ATI-002
- **Uses contract:** ATI-001
- **Paths:** supabase/functions/propose-gifts/, supabase/functions/build-quiz/, src/app/quiz/, src/features/candidates/, src/features/quiz/, tests/quiz.test.ts
- **Freeze-Allowed:** no
- **Acceptance:**
  - Recipe: flow · Hero: the "¿esto o esto?" round card (quiz) and the 5 candidate cards with their clues (owner)
  - "Proponer regalos" calls the Edge Function `propose-gifts` (Claude) and shows 5 candidates, each with the clues that justify it; if Claude fails, the cached answer for the demo case is shown
  - The owner picks 3; `build-quiz` makes 8 rounds where each real candidate faces same-price decoys; fallback: 4 fixed rounds
  - The recipient plays "¿Qué tipo de duende navideño eres?" and gets a funny result; the owner sees answers live, the winning candidate and the thermometer (RPC `thermometer`)
  - One task on purpose: candidates and quiz are one chain (the wow), split would serialize on the same Edge Function contract
  - From the recipient's session `select * from clues` and `select * from quiz_rounds` return 0 rows (RLS proof, shown on stage)
  - `bash .uak/bin/smoke` exits 0
- **Tests:** proposes_five_candidates_with_justifying_clues, falls_back_to_cached_candidates_when_claude_fails, quiz_never_reveals_which_options_are_real_gifts, ranking_picks_candidate_chosen_most, recipient_reads_zero_clues_and_zero_rounds
- **Verify:** `npx vitest run tests/quiz.test.ts`
- **Next step:** write `tests/quiz.test.ts` against FakeClaude and FakeSupabase, then `supabase/functions/propose-gifts/index.ts`

## ATI-005 · Landing with a one-tap "Probar ahora" demo, no login

- **Type:** feature
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1 · `IDEA.md` §1, §4 (voters open this page first)
- **Depends on:** ATI-001, ATI-002
- **Uses contract:** ATI-003
- **Paths:** src/app/page.tsx, src/features/landing/, src/app/probar/, tests/landing.test.ts
- **Freeze-Allowed:** yes
- **Acceptance:**
  - Recipe: detail · Hero: the one line + a big "Probar ahora" button
  - Built with the skill `landing-story` from `IDEA.md`: the one line, the wow as a real screen of the app, three steps, the call to action
  - "Probar ahora" signs in anonymously (no login, no form), creates a demo case with the 6 preloaded clues (`demo_data: true`) and lands on the live board in one tap
  - Screenshots at 1280×720 and 390×844 in `.uak-shots/ATI-005/`
  - `bash .uak/bin/smoke` exits 0
- **Tests:** quick_try_signs_in_anonymously_without_login, quick_try_creates_demo_case_with_six_clues, quick_try_redirects_to_the_board
- **Verify:** `npm run build && npx vitest run tests/landing.test.ts && bash .uak/bin/design-lint`
- **Next step:** write `tests/landing.test.ts` against FakeSupabase, then `src/app/probar/route.ts`
