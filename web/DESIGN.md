# DESIGN · Atínale

> Locked by ATI-002 from the direction Victor picked by looking (R1 v1, plain board). Global visual changes need a human-approved `uak decision`.

## Direction
- Name: `Tablero oscuro mono` · Intent: a detective board at night: ink background, one vermilion accent, clues as paper notes, routes that lead to one gift.
- The one memorable element: the complete isometric gift box and the red routes drawn to it (landing hero and the board's empty state); everything else is calm and flat.
- References: `web/public/design-lock/refs/` (the winning landing capture; no external product refs were given).

## Type
- Families: display `Martian Mono` 600 · body `Noto Sans` 400/600
- Scale (px): `12 / 14 / 16 / 20 / 28 / 48` (hero display on the landing: 68 at 1280, 34 at 390)
- Body: `16` px · line height `1.5` · hero display `48-68` px · tabular figures for numbers: yes (`.num`, stats, thermometer)

## Space and shape
- Spacing scale (px): `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64` (use 3-4 steps per screen)
- Radius family: `0 / 4 / 8`, default 0 (hard edges) · elevation: one level (`--shadow`: 2px hairline ring), hairlines `2px --line`
- Content width `1200` px · side panel `380` px

## Color (tokens in `src/app/globals.css`)
| Token | Value | Job |
|---|---|---|
| `--bg` | `#0d1117` | page |
| `--surface` | `#161c25` | the one container level |
| `--text` / `--text-2` | `#f4efe6` / `#98a1ae` | body / secondary |
| `--accent` | `#ff5a36` | the primary action and the brand moment, nothing else |
| `--accent-ink` | `#0d1117` | text on the accent (about 6.7:1) |
| `--ok` / `--warn` / `--bad` | `#3fb97a` / `#f2b134` / `#ff7a7a` | data states only |
| `--ok-ink` / `--warn-ink` / `--bad-ink` | `#06210f` / `#2a1c00` / `#2a0505` | text on each state color (≥ 4.5:1) |
Disabled: a flat `--line` fill with `--text-2` text, never the accent at low opacity.

## Shell (owned by the design lock task)
- `AppShell` · `NavBar` (brand mark, segmented for views, 6 entries at most, the rest in a menu) · `PageHeader` · `PageLayout` (`dashboard` and `flow`), in `src/components/ui/`
- At 390 wide: the segmented nav stays in the top bar (3 short labels); with more than 4 views it becomes a bottom bar.

## Screens: one recipe and one hero each
| Screen | Recipe (skill `product-ui` §2) | Hero |
|---|---|---|
| Tablero del caso (`/caso`) | dashboard | the board of paper clues plus the 60→90 thermometer |
| Formulario de agente (`/agente`) | flow | the single clue textarea and "Enviar pista" |
| Quiz a ciegas (`/quiz`) | flow | the two huge "esto o esto" options, one in accent |
| Landing | `landing-story` | the stage loop: clues, routes, the complete gift box (`design-lock/landing-v1.html`) |

Locked captures: `web/public/design-lock/screens/{board,agent-form,quiz}-{1280,390}.png`. A new screen copies the one with its recipe, not the board.

## AI tells we refuse
- A colored side stripe on rows or cards · a card inside a card · a grid of equal boxes
- Purple-blue gradients, glass on every surface, emoji as icons, tracked-out uppercase eyebrows over every heading
- Three equal pricing or feature cards · every label in the same weight · `demo:`, `undefined` or raw IDs on screen
- Street maps or decorative grids behind the stage · glows and neon blurs · the recipient ever seeing clue text on screen
