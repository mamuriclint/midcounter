# MLBB Mid-Lane Counter

MLBB Mid-Lane Counter is a searchable draft tool for finding a mid-lane hero that answers the enemy lineup. Select two to five opposing heroes, run the analysis, and compare ranked recommendations with a clear explanation of how each score was calculated.

The interface follows the minimal Bryl design direction: monochrome surfaces, hairline borders, compact metadata, artwork-led hero tiles, soft shadows, and a switchable light/dark theme.

## What it does

- Searches the full 134-hero catalog included in the current snapshot.
- Lets users select between two and five enemy heroes.
- Supports individual removal, reset, and re-analysis.
- Ranks mid-lane recommendations from strongest to weakest answer.
- Explains each recommendation through matchup, team-fight, damage, control, and execution scores.
- Shows hero artwork, roles, lanes, specialties, attack type, damage type, and patch metadata.
- Supports responsive layouts for desktop and mobile draft phases.
- Includes reduced-motion support and a persistent light/dark theme toggle.

## Current data

The checked-in catalog is a deterministic snapshot sourced from [MLBBDex](https://mlbbdex.com/). It currently contains 134 heroes and patch metadata for Mobile Legends: Bang Bang patch **2.2.38**.

Hero artwork is bundled locally in `client/public/heroes/` (icon and portrait per hero, served as `/heroes/<slug>-icon.webp`), so the app does not depend on remote image requests at runtime. Curated matchup overrides remain separate from the generated catalog so data synchronization does not replace hand-tuned counter logic.

The app is a prototype snapshot. Its recommendations are explainable heuristics, not a live statistical win-rate model.

## How recommendations are scored

The recommendation engine lives in [`client/src/lib/counter.ts`](client/src/lib/counter.ts). It combines five dimensions:

- **Matchup:** direct advantages against the selected enemy heroes.
- **Team fight:** how well the candidate contributes to grouped fights.
- **Damage:** damage profile and pressure against the opposing draft.
- **Control:** crowd control, disruption, and ability effects.
- **Execution:** how practical the candidate is to pilot into the lineup.

The engine returns both the ranked result and the component scores used to explain it. The scoring code is deterministic, so the same enemy selection produces the same recommendation set.

## Project structure

```text
client/src/pages/Home.tsx       Main draft workflow and recommendation UI
client/src/lib/counter.ts       Hero model, filtering, scoring, and recommendations
client/src/lib/hero-data.ts     Generated hero catalog and patch metadata
client/src/lib/curated-seed.ts  Curated matchup and hero overrides
client/src/lib/counter.test.ts  Recommendation and roster regression tests
client/src/index.css             Bryl-inspired visual system and responsive styles
scripts/sync-mlbb-data.py       MLBBDex catalog, patch, and local artwork synchronization script
client/public/heroes/           Bundled hero icons and portraits (refreshed by the sync script)
```

## Run locally

Requirements:

- Node.js
- pnpm 10.18.0 or a compatible pnpm version

Install dependencies and start the static development server:

```bash
pnpm install
pnpm dev:static
```

The development server runs on port 3000 by default. Set `PORT` to use another port:

```bash
PORT=3001 pnpm dev:static
```

## Validate the project

Run the type checker and the full test suite:

```bash
pnpm check
pnpm test
```

Build the static production output:

```bash
pnpm build:static
```

The production files are written to `dist/public`.

## Update hero and patch data

Run the deterministic synchronizer from the project root:

```bash
python3 scripts/sync-mlbb-data.py
```

The script reads the public MLBBDex hero and patch endpoints, detects the current patch, and regenerates `client/src/lib/hero-data.ts` when the snapshot changes. It also refreshes the bundled artwork in `client/public/heroes/`: each hero's icon and portrait are downloaded from MLBBDex, validated as WebP, written only when the bytes changed, and artwork for heroes no longer in the roster is removed. `hero-data.ts` references the local `/heroes/...` paths, never remote image URLs. If an artwork download fails, the existing local file is kept; the sync fails loudly if a hero would end up with no local artwork. It does not modify the curated matchup overrides.

A GitHub Actions workflow (`.github/workflows/sync-mlbb-data.yml`) runs the same sync every two weeks (2nd and 16th) at **02:00 Asia/Taipei** (18:00 UTC on the 1st and 15th) and can also be started manually from the Actions tab. It downloads new or changed hero artwork into `client/public/heroes/`, validates that every referenced artwork file exists locally, and commits to `main` only when the catalog or artwork changed. Vercel then redeploys from that commit. No external scheduler is required.

If synchronization or validation fails, the previous committed snapshot should remain the source of truth. Never force-push generated data over a newer remote commit.

## Deploy to Vercel

This is a static Vite application and can be deployed directly from GitHub.

Use these Vercel settings:

- **Framework preset:** Vite
- **Install command:** `pnpm install --frozen-lockfile`
- **Build command:** `pnpm build:static`
- **Output directory:** `dist/public`
- **Production branch:** `main`

A successful push to GitHub can trigger a new Vercel deployment when the repository is connected in Vercel.

## Repository

```text
https://github.com/mamuriclint/midcounter.git
```

GitHub is the single source of truth. The biweekly GitHub Actions sync commits catalog and artwork updates to `main`, and Vercel deploys from `main`. No external platform or scheduler is involved.

## Attribution and license

The application code is released under the MIT License.

Hero and patch data are sourced from [MLBBDex](https://mlbbdex.com/) and ultimately attributed according to the source project's published documentation and licensing terms. MLBBDex artwork and data remain subject to their respective source licenses.
