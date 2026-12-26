# Architecture Guide

This document explains how **PlayWithRio** organizes dozens of creative 3D, 2D, architectural, game, and animation projects inside a single **TanStack Start** application without letting code tangle or bundle sizes explode.

## Layered Architecture

```mermaid
flowchart TD
  Routes["src/routes/* (TanStack Start Manager)"] --> Registry["src/projects/registry.ts"]
  Routes --> ServerFns["src/platform/server/playground.functions.ts"]
  Routes --> UIKit["src/kits/ui"]

  Registry -->|"lazy import()"| ProjectA["src/projects/modern-pavilion"]
  Registry -->|"lazy import()"| ProjectB["src/projects/courtyard-tower"]
  Registry -->|"lazy import()"| ProjectC["src/projects/orbital-runner"]

  ProjectB -->|"public surface only"| ExportsA["modern-pavilion/exports.ts"]
  ProjectA --> ThreeKit["src/kits/three"]
  ProjectB --> ThreeKit
  ProjectC --> ThreeKit
  ProjectA --> UIKit
  ProjectB --> UIKit

  ServerFns --> RuntimeServer["src/platform/server/runtime.server.ts"]
  ServerFns --> StoreServer["src/platform/backend/store.server.ts"]
  ServerFns --> AuthServer["src/platform/auth/session.server.ts"]
```

## Core Design Principles

### 1. Code-Split Project Isolation
- Every project lives under `src/projects/<slug>/` and is split into two files:
  - `meta.ts`: Pure serializable metadata (`ProjectManifest`). Imported eagerly by `registry.ts` so the homepage catalog and server functions remain tiny and SSR-safe.
  - `index.tsx`: Interactive scene/canvas component. Registered in `PROJECT_LOADERS` via dynamic `() => import('~/projects/<slug>')` so Three.js and project-specific shaders are only downloaded when a user opens that project.

### 2. Cycle-Free Reusability Across Projects
Sharing building blocks follows two explicit tiers:
1. **Cross-Project Public Surface (`src/projects/<slug>/exports.ts`):** When Design B needs a specific component built for Design A (for example, `courtyard-tower` reusing the mullioned glass curtain wall and concrete slabs from `modern-pavilion`), Design A exposes pure factory/component functions in `exports.ts`. Design B imports only from `~/projects/<slug>/exports`, never from private scene internals.
2. **Core Shared Kits (`src/kits/*`):** When a utility is foundational or shared across multiple categories (e.g., `ThreeStage`, `createStudioLighting`, `Canvas2DStage`, `StageShell`), it lives in `src/kits/`.

### 3. Per-Route SSR Modes
TanStack Start lets each route pick the rendering mode that matches its workload:

| Route | Mode | Why |
| :--- | :--- | :--- |
| `/` | `ssr: true` | Full HTML catalog on first byte, Zod-validated search params, and streamed server insights (`defer`). |
| `/kits` | `ssr: true` | Fast server-rendered catalog of kits and public cross-project exports. |
| `/projects/$slug` | `ssr: 'data-only'` | Server loader resolves manifest, presets, and `<head>` metadata; WebGL/Canvas mounts purely client-side with zero hydration conflicts. |
| `/sandbox` | `ssr: false` | Client-only SPA route for `localStorage` state and interactive RPC boundary testing. |
| `/api/health` | Server Route | Portable JSON health endpoint via `server.handlers.GET`. |

### 4. Explicit Server-Only Boundaries
- Every module using `node:*` built-ins, `process.env`, database drivers, or auth secrets lives in `*.server.ts` under `src/platform/` and wraps its functions in `createServerOnlyFn`.
- Client components and routes interact with server capabilities exclusively via typed `createServerFn` endpoints in `src/platform/server/playground.functions.ts` with Zod `.validator(...)` schemas.

### 5. Portable Deployment Runtime (Bun Dev → Netlify Prod)
- Local development runs on **Bun** (`bun run dev`).
- Production builds target **Netlify** solely via `@netlify/vite-plugin-tanstack-start` in `vite.config.ts` and `netlify.toml`.
- Application routes, projects, kits, and server functions contain zero platform-specific code, so switching or adding deployment targets never changes the application model.
