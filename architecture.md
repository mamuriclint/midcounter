# Architecture & Design

## Product architecture

This is a static-first React/Vite web app. Hero data and recommendation rules live in typed client modules so draft analysis is instant, deterministic, and usable without login or a backend. The scoring function is isolated in `client/src/lib/counter.ts`, making it straightforward to replace curated rules with patch data later. The app exposes `/` as its only product route and keeps `/manus-routes.json` synchronized.

## Design direction

Three possible directions considered:
- **Tactical draft board** — 0.06 probability. High-contrast ink, lime, and orange with compact information density.
- **Arcade neon** — 0.05 probability. Dark neon gradients and glowing cards.
- **Editorial scouting report** — 0.04 probability. Warm paper tones and serif typography.

Chosen direction: **Tactical draft board**.

### Design Movement
Competitive game UI translated into a calm scouting desk: utilitarian, sharp, and legible under draft-phase pressure.

### Core Principles
1. Make the next action obvious: choose enemies, then analyze.
2. Keep recommendation logic visible and explainable.
3. Use compact data cards without feeling cramped on mobile.
4. Create hierarchy through color bands, not decorative noise.

### Color Philosophy
Ink navy and soft paper form the trustworthy analysis surface. Acid lime marks actionable recommendations; amber flags uncertainty or the need for more inputs; coral marks removal and warnings. These colors are functional signals, not decoration.

### Layout Paradigm
A left-to-right scouting flow on desktop and a stacked draft flow on mobile: title and context, enemy selection rail, then a recommendations column. The main panel is intentionally offset with a subtle vertical lime rule rather than a centered dashboard grid.

### Signature Elements
- A lime vertical “analysis rail” beside the hero recommendation.
- Monospaced eyebrow labels for draft state and scoring metadata.
- Hero portraits rendered as tonal gradient tiles with initials, avoiding noisy stock imagery.

### Interaction Philosophy
Every selection immediately changes state; analysis is explicit but never hidden. Selected enemies become removable chips. Empty and over-limit states are explained inline. Results animate in with short, low-key transitions.

### Animation
Use 160–220ms ease-out transitions for chips and result cards. Avoid looping motion; only the selected result rail and score meter should gently transition when the result set changes.

### Typography System
Use a bold geometric sans for headings and a clean system sans for body copy. Monospaced labels are reserved for tags, scoring labels, and metadata. Heading scale is compact and editorial, with a wide line height for mobile readability.

### Brand Essence
**LaneRead** is a fast, explainable mid-lane draft scout for players who want a confident pick without pretending the meta is static. Personality: tactical, direct, grounded.

### Brand Voice
Headlines are decisive; supporting copy explains the “why.” Example lines: “Read the enemy draft.” and “Your best answer is the pick that solves the most problems.”

### Wordmark & Logo
A compact `LR` mark inside a split square: one half ink, one half lime. The wordmark uses uppercase `LANEREAD` with the last four letters set in lime.

### Signature Brand Color
**Signal Lime** `#C7F36B` — an ownable, high-visibility cue for the best answer and primary action.
