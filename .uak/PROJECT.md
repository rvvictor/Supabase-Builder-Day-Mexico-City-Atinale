# PROJECT · Supabase Builder Day: Mexico City (sprint mode)

> Filled in by `/uak-setup` with the human at minute 0. uak reads the flat fields of the last block from
> the remote `main`, so a stale worktree can never change permissions.

## Event
| Field | Value |
|---|---|
| Event / challenge | Supabase Builder Day: Mexico City · https://supabase.com/builderday/city/mexico-city · https://supabase.com/builderday |
| Start | 2026-12-10 19:30 America/Mexico_City |
| Official deadline | 2026-12-10 21:00 America/Mexico_City · platforms: entry on the Builder Day site (public vote), public GitHub repo, Vercel deploy |
| Schedule (`uak clock`) | design lock 19:45 · first claim by 19:50 · walking skeleton 20:00 · plan-B video 20:15 |
| Freeze | 20:30 (`Freeze-Epoch: 1796956200`) |
| Clean rehearsal / plan B | 20:40 |
| Internal submission | 20:45 (Vercel link goes up at ~20:00: voting runs from minute 1, keep improving behind the same link) |
| Humans | Victor: builder · submission owner: Victor |
| Agents | victor-1 (build), victor-r (review) |
| Machines | Victor's laptop · ports already taken: none |

## Official rubric (weights sum to 100)
No rubric: the winner is chosen by public vote only.
| ID | Criterion | Weight | Evidence in the demo |
|---|---|---:|---|
| C1 | Public vote at the venue | 100 | Live demo at the table: QR "Sé agente", board moving in real time, blind-quiz twist, RLS proof |

## Event rules
| Topic | Confirmed rule | Source |
|---|---|---|
| AI use / prior code | AI allowed · no prior code (everything built during the event) | Victor (human); unverified on the page |
| Data and licenses | Demo data only; preloaded clues marked `demo_data: true` | — |
| Pitch and video limits | No pitch and no video required | Victor (human) |
| Repository requirements and disqualification rules | Must use Supabase (only requirement) | Victor (human); https://supabase.com/builderday |
| Sponsor requirements, if required by the official rules | Supabase must be used | https://supabase.com/builderday |

## Plan B
- A screen recording of the whole flow at `docs/demo/plan-b.mp4` (v1 at 20:15, final at 20:40). Use it if the network, Claude (Edge Function) or Realtime fails. Preloaded: 6 clues from 3 fake agents and a cached Claude answer for the demo case.

## Executable config
A human sets `yes`. A missing field means `no`.

```text
Mode: sprint
Backlog-Proposed-Epoch: 0
Backlog-Approved: yes
Autonomy: yes
Auto-Merge: yes
Review-Mode: claims
Plan-Channel: claims
Freeze-Epoch: 1796956200
Lease-Seconds: 2700
Review-Lease-Seconds: 14400
Events-Per-Session: 100
Checkpoint-Percent: 60
Merge-Lease-Seconds: 1800
Merge-Wait-Seconds: 180
Merge-Adopt-Seconds: 300
Max-Parallel-Subagents: 4
Opus-Subagents-Per-Session: 2
Pace: auto
Subagent-Hard-Cap: 6
Strong-Hard-Cap: 3
Subagents-Per-Session: 40
Subagents-Per-Machine: 8
Subagent-Burst-Per-Minute: 6
Max-Worktree-Agents: 6
Blackbox: on
Live-URL: -
Additive-Paths: -
UI-Paths: app/, components/, src/app/, src/components/
Test-First: yes
```
Start-Epoch: 1796952600
Deadline-Epoch: 1796958000
