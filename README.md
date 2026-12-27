# PlayWithRio — Creative 3D, Architecture, Game & 2D Playground

**Live Demo:** https://playwithrio.netlify.app/

**PlayWithRio** is a modular interactive playground managed by **TanStack Start**, running purely on **Bun** in local development (`bun dev`) and targeting **Netlify** for production and deploy preview builds. It hosts Three.js architectural models, 3D mini-games, generative 2D design studies, and motion/animation labs under one clean, reusable architecture.

## Highlights

- **Playground Manager Homepage (`/`):** Full-document SSR catalog with category tabs (`Architecture`, `3D & Shaders`, `Games`, `2D Design`, `Animation`), Zod-validated search & engine filters, and streaming server insights (`defer()` + `<Suspense>` + `<Await>`).
- **Per-Route SSR Strategy:**
  - `ssr: true` on `/` and `/kits` for fast full-document HTML and SEO.
  - `ssr: 'data-only'` on `/projects/$slug` so manifests, server presets, and `<head>` metadata load on the server while WebGL/Three.js and HiDPI Canvas 2D stages mount cleanly on the client.
  - `ssr: false` on `/sandbox` for local-first `localStorage` notes plus on-demand server RPC testing.
- **Two-Tier Reusability Model:**
  - **Shared Kits (`src/kits/`):** Foundational Three.js (`ThreeStage`, lighting rigs, PBR architectural materials, ground grid), Canvas 2D (`Canvas2DStage`), and accessible UI controls (`StageShell`, `ControlPanel`, `Badges`).
  - **Cross-Project Public Exports (`src/projects/<slug>/exports.ts`):** Projects can expose reusable primitives for other projects (e.g., `courtyard-tower` directly imports slabs, glass curtain walls, and timber colonnades from `modern-pavilion/exports.ts`).
- **Explicit Server-Only Boundaries & Future Backend/Auth Readiness:** Server logic lives behind `createServerOnlyFn` in `src/platform/` (`auth/session.server.ts`, `backend/store.server.ts`, `server/runtime.server.ts`) and typed `createServerFn` RPCs.

## Starter Projects

| Project | Category | Engine | Reuses / Exports |
| :--- | :--- | :--- | :--- |
| **Rumah 1001** (`/projects/rumah-1001`) | Architecture | Three.js | Uses `~/kits/three`, `~/kits/ui` & `modern-pavilion/exports`; exports `createRosterWall`, `createSolarPanelArray`, `createCeilingFan`, `createStylizedCar`, `createBydSealion7`, `createStylizedMotorbike` |
| **Modern Cantilever Pavilion** (`/projects/modern-pavilion`) | Architecture | Three.js | Uses `~/kits/three` & `~/kits/ui`; exports `createArchitecturalSlab`, `createGlassCurtainWall`, `createTimberColonnade` |
| **Terraced Courtyard Tower** (`/projects/courtyard-tower`) | Architecture | Three.js | Uses `~/kits/three` **and** imports primitives from `~/projects/modern-pavilion/exports` |
| **Orbital Lane Runner** (`/projects/orbital-runner`) | Games | Three.js | Uses `~/kits/three` (`ThreeStage`, `createStudioLighting`) |
| **Flow Field Atelier** (`/projects/flow-field-atelier`) | 2D Design | Canvas 2D | Uses `~/kits/canvas2d` (`Canvas2DStage`) with PNG export |
| **Spring Harmonic Lab** (`/projects/spring-harmonic-lab`) | Animation | Canvas 2D | Uses `~/kits/canvas2d` (`Canvas2DStage`) |

## Quick Start

```bash
bun install
bun run dev        # Start local dev server at http://localhost:3000
bun run typecheck  # Strict TypeScript check
bun run build      # Build client + SSR + Netlify serverless output
bun run check      # Typecheck + production build
```

## Branching & Pull Request Policy

Direct pushes, force pushes, and deletion on `master` are blocked by a GitHub Ruleset (with zero bypasses). Do not commit directly to `master` locally—create a dedicated feature branch (or an isolated git worktree off `origin/master`, which is required for AI agents per [AGENTS.md](AGENTS.md)) and merge via a Pull Request into `master`.

## Documentation

- **For AI Coding Agents:** [AGENTS.md](AGENTS.md)
- **System Architecture & Boundaries:** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- **Creating a New Project:** [docs/CREATING_A_PROJECT.md](docs/CREATING_A_PROJECT.md)
- **Reusable Kits & Cross-Project Sharing:** [docs/REUSABLE_KITS.md](docs/REUSABLE_KITS.md)
- **Backend & Authentication Integration:** [docs/BACKEND_AND_AUTH.md](docs/BACKEND_AND_AUTH.md)
