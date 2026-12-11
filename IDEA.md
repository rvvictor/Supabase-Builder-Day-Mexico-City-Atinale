# IDEA · Atínale

> Challenge: Supabase Builder Day · Event: Supabase Builder Day: Mexico City, 2026-12-10 19:30–21:00 America/Mexico_City. Tags: **[Decided]** · **[Recommended]** · **[To validate]**.
> Source: `docs/BLUEPRINT.md`. §4 → vertical tasks · §6 → contract · §7 → spikes · §8 → acceptance.

## 0. Name and brand (fixed at T0)
- Name: **Atínale** [Decided] · repo: `Supabase-Builder-Day-Mexico-City-Atinale` · deploy: Vercel · tagline: "Tus amigos saben qué le gusta. Ella sabe qué quiere."
- Renaming after T−50% needs a human `uak decision`.
- Look: festive December (posadas, intercambio), "detective board" feel. References and brand color: [To validate] at the design lock.

## 1. One line
For **people with a gift pending this December (intercambios, posadas)**, who **end up buying by category ("hombre, 30, tecnología") or a gift card**, **Atínale** lets them **collect clues from the person's friends, get 5 justified gift candidates and validate them blindly with the person herself through a viral quiz**, unlike **a chat that recommends things or a wishlist that spoils the surprise**.
Edge over other teams: not a chatbot. Three kinds of people connected by the database (owner, agents, recipient), and the secret is guaranteed by Postgres RLS, not by the frontend.

## 2. Users
| Persona | Moment | Need | Flow step |
|---|---|---|---|
| Dueño (gift giver) | Has a gift to buy this week | Know what she really wants without asking | 1, 3, 4 |
| Agente (friend, no account) | Gets a link from the owner | Drop a clue in seconds, no signup | 2 |
| Destinataria (Mariana) | Gets a "¿Qué tipo de duende navideño eres?" link | Play a fun quiz, never see her file | 5 |

## 3. Demo case
A volunteer from the room: their friends at the venue drop clues while people vote, or 6 clues from 3 fake agents are preloaded (`demo_data: true`). The volunteer plays the quiz on stage and then learns it chose their gift.

## 4. Demo flow (6 steps or fewer, 3 min or less; each step = one vertical task)
| # | User does | Sees on screen | API | Prio |
|---|---|---|---|---|
| 1 | Owner creates a case and gets the agent link + big QR | Detective board, QR "Sé agente" | RPC `create_case`, Auth anonymous | P0 |
| 2 | Agents open the link (no account) and drop text clues | Clues appear live on the board, "3 agentes aportando ahora" | RPC `join_case`, Realtime Changes + Presence | P0 |
| 3 | Owner taps "Proponer regalos" | 5 candidate cards, each with the clues that justify it | Edge Functions `extract-signals`, `propose-gifts` (Claude) | P0 |
| 4 | Owner picks 3 and launches the blind quiz | Quiz link/QR "¿Qué tipo de duende navideño eres?" | Edge Function `build-quiz`, RPC | P0 |
| 5 | Recipient plays 8 "¿esto o esto?" rounds | **Wow:** her funny result; the owner sees answers live and the winning candidate; the thermometer goes from 60 to 90 | RPC `answer_round`, Realtime, RPC `thermometer` | P0 |
| 6 | Presenter runs `select * from clues` and `select * from quiz_rounds` as the recipient | Both return 0 rows | RLS | P0 |

- Wow in one sentence: "El quiz que acabas de jugar era la prueba a ciegas": she chose her own gift without knowing. · seconds until the wow: ~45 (quiz first). Plan B: preloaded clues, cached Claude answer for the demo case, 4 fixed quiz rounds if `build-quiz` is not ready, screen recording.

## 5. Technical core
- Method: RLS with three roles per case (owner, agent, recipient) over anonymous sign-ins; sensitive logic in Postgres RPC (join by link, serve the quiz without revealing which options are real gifts, thermometer). The LLM does **not** produce the key number: Claude groups clues into signals, proposes candidates and disguises the quiz; the 0–100 thermometer and the quiz ranking are computed by a Postgres function and cannot be inflated from the client.
- Honest validation: the RLS proof is shown live (0 rows from the recipient's session). The thermometer formula is shown as SQL.

## 6. Data (SQL base and RPC in `docs/BLUEPRINT.md` §Modelo de datos y RLS)
| Entity | Key fields | Source (license) |
|---|---|---|
| cases | id, owner, recipient name, occasion, date | user input |
| case_members | case_id, user_id, role (owner/agent/recipient) | join by link |
| clues | case_id, author, text, created_at | agents |
| signals | case_id, kind (gusto/frustración/tiene/odia), text | Claude |
| candidates | case_id, title, price, justification clue ids | Claude |
| quiz_rounds / quiz_options / quiz_answers | round, options (real or decoy, hidden from recipient), answer | Claude + recipient |

## 7. AI and external APIs (each = a 30-min spike + a recorded fallback)
| Use | Model/API [To validate] | Key owner | Fallback |
|---|---|---|---|
| Signals + 5 candidates | Claude via Supabase Edge Function (`extract-signals`, `propose-gifts`) | Victor (Edge Function secret, never in the client) | Cached last answer for the demo case in a table |
| Disguised quiz | Claude via Edge Function `build-quiz` | Victor | 4 fixed rounds |
| Anti-repetition memory (optional) | Supabase AI gte-small + pgvector | — | Skip; mention as next step |

## 8. Rubric → evidence
| Official criterion | Weight | Step/artifact that proves it |
|---|---|---|
| Public vote (no rubric) | 100 | Deployed Vercel link up by ~20:00; QR at the table so every visitor drops a clue and sees the board move; stage demo steps 1–6 |

## 9. Scope
Out: cooperacha with Stripe, voice notes, QR reveal page, exchange mode, reminder queue (mentioned as next steps). Optional if time: thermometer polish, anti-repetition memory with 3 preloaded gifts, `cron.schedule` for the date radar. · Simulated with `demo_data`: 6 clues from 3 fake agents, cached Claude answer. · UI language: Spanish (MX). · Ethics/data: only clues from close people, no social scraping; the reveal tells the person everything.

## 10. Citable facts (verified on 2026-12-10)
| Fact | Source URL |
|---|---|
| Event: Supabase Builder Day, Mexico City | https://supabase.com/builderday/city/mexico-city |
