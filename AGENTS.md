# AGENTS.md

Operating manual for AI coding agents working in **PlayWithRio**.

## 1. Repository Mission

**PlayWithRio** is a modular creative and interactive playground managed by **TanStack Start**. It hosts many independent interactive projects across **Architecture** (3D houses, pavilions, spatial studies), **3D & Shaders** (Three.js), **Games**, **2D Design** (Canvas/SVG), and **Animation**, while keeping building blocks cleanly reusable across projects and keeping server/backend/auth capabilities behind explicit boundaries.

- **Live Deployment:** https://playwithrio.netlify.app/
- **Runtime:** Pure **Bun** in local development (`bun dev`, which runs `bun --bun vite dev --port 3000`); **Netlify** deployment target attached only during builds (`bun run build` via `@netlify/vite-plugin-tanstack-start` + `netlify.toml`) for production and deploy previews.
- **Language:** Write **all** documentation, comments, JSDoc, commit messages, and UI copy in **English**.

---

## 2. Layered Directory Map & Import Rules

```text
src/
├── platform/   # Shared domain types, Zod schemas, server-only runtime/backend/auth boundaries
├── kits/       # Reusable graphics & UI building blocks shared across all projects
│   ├── three/      # ThreeStage, lighting rigs, architectural materials, ground helpers
│   ├── canvas2d/   # Canvas2DStage (HiDPI + ResizeObserver + clamped RAF)
│   └── ui/         # StageShell, ControlSection, RangeControl, SegmentedControl, Badges
├── projects/   # Self-contained playground projects (lazy-loaded by slug)
│   ├── registry.ts         # Single source of truth for manifests & dynamic imports
│   └── <slug>/
│       ├── meta.ts         # Data-only ProjectManifest (SSR-safe, no Three.js/DOM imports)
│       ├── exports.ts      # Optional public reusable primitives for other projects
│       └── index.tsx       # Default-exported interactive React component
└── routes/     # TanStack Start file-based routes (Playground Manager shell)
```

### Strict Dependency Rules (Do Not Violate)

1. **`platform/`** may only depend on standard libraries, Zod, and TanStack Start server utilities. Never import from `kits/` or `projects/<slug>/index.tsx` (only `projects/registry.ts` manifests are safe).
2. **`kits/`** may import from `platform/types.ts` and third-party graphics libraries (`three`, `react`). **Never** import from `projects/` or `routes/`.
3. **`projects/<slug>/meta.ts`** must stay **100% serializable and browser-free** (no `three`, no `window`, no React components) so SSR routes and server functions can inspect manifests safely.
4. **Cross-Project Reuse:** Project B **may** reuse primitives from Project A **only** by importing from `~/projects/<slug-a>/exports`.
   - **Never** import internal files (like `~/projects/<slug-a>/index.tsx` or private helpers) from another project.
   - `exports.ts` must have **zero circular dependencies** and must not depend on React route state.
   - When a reusable primitive is needed across 2+ categories or becomes foundational, promote it to `src/kits/<domain>/` and document it in [docs/REUSABLE_KITS.md](docs/REUSABLE_KITS.md).
5. **Server-Only Isolation:** All `node:*` imports, `process.env` reads, database clients, and auth secrets **must** live in `*.server.ts` files wrapped in `createServerOnlyFn(...)` and be exposed to routes/components exclusively through `createServerFn(...)` with `.validator(zodSchema)`.
6. **Runtime Portability:** Never write Netlify-specific or Bun-specific code inside `src/routes/`, `src/kits/`, or `src/projects/`. Deployment targeting stays strictly in `vite.config.ts` and `netlify.toml`.

---

## 3. Adding a New Playground Project (Checklist)

Before creating a new project, inspect `src/kits/` and `/kits` to reuse existing stages, lighting rigs, materials, and controls.

1. Choose a kebab-case `<slug>` (e.g., `tropical-villa`, `isometric-puzzle`, `kinetic-type`).
2. Create `src/projects/<slug>/meta.ts` exporting a typed `ProjectManifest` (`slug`, `title`, `summary`, `category`, `engine`, `status`, `tags`, `createdAt`, `accent`, `uses`, and optional `reusableExports` / `capabilities`).
3. Create `src/projects/<slug>/index.tsx` with a default-exported component accepting `PlaygroundProjectProps`:
   - For Three.js projects, mount inside `ThreeStage` from `~/kits/three` and dispose any custom geometries, materials, or textures in `onDispose`.
   - For Canvas 2D projects, mount inside `Canvas2DStage` from `~/kits/canvas2d`.
   - Wrap the viewport and sidebar inside `StageShell` from `~/kits/ui` and use `ControlSection`, `RangeControl`, `SegmentedControl`, and `ToggleControl` for consistent accessible controls.
4. *(Optional)* If the project creates primitives that other designs could reuse (e.g., roof trusses, trees, shaders, physics helpers), extract them into `src/projects/<slug>/exports.ts` with JSDoc and declare them in `meta.ts` under `reusableExports`.
5. Register the project in `src/projects/registry.ts`:
   - Add the manifest to `PROJECT_MANIFESTS`.
   - Add `'<slug>': () => import('~/projects/<slug>')` to `PROJECT_LOADERS`.
6. Run verification (`bun run check`) and verify the new route renders cleanly.

See [docs/CREATING_A_PROJECT.md](docs/CREATING_A_PROJECT.md) for a full copy-paste template.

---

## 4. Per-Route SSR Mode Policy

| Route | SSR Mode | Rationale |
| :--- | :--- | :--- |
| `/` (Playground Manager) | `ssr: true` | Instant SEO HTML, Zod-validated search params, streamed server insights (`defer`). |
| `/kits` (Kits Catalog) | `ssr: true` | Static/SSR browsable reference of shared kits and cross-project exports. |
| `/projects/$slug` (Project Stage) | `ssr: 'data-only'` | Server loader fetches manifest, presets, and SEO `<head>` while WebGL/Canvas mounts strictly on the client without hydration errors. |
| `/sandbox` (Local Scratchpad) | `ssr: false` | Browser-only `localStorage` state plus on-demand `POST` server functions. |
| `/api/*` | Server Route (`server.handlers`) | Portable JSON/HTTP endpoints. |

---

## 5. TanStack Start & Three.js Conventions

- **Server Functions (`@tanstack/react-start` v1.170+):** Always validate inputs with `.validator(zodSchema)` (not `.inputValidator`). Use `method: 'GET'` for reads and `method: 'POST'` for mutations.
- **Search Params:** Validate route search parameters with Zod schemas that include `.catch(...)` defaults so malformed URLs safely redirect/recover during SSR.
- **Resource Disposal:** Every Three.js project **must** dispose custom geometries, materials, textures, and event listeners on unmount (`onDispose` callback in `ThreeStage`) so switching between projects never leaks WebGL contexts or GPU memory.
- **Accessibility:** Use semantic HTML (`<search>`, `<form>`, `<fieldset>`, `<legend>`, `<label htmlFor>`, `aria-label` on `<canvas>`), visible `:focus-visible` rings, and non-color-only status/category indicators.
- **JSDoc Standard:** Document all exported functions, interfaces, components, types, and project manifests with concise **English JSDoc**.

---

## 6. Git, Branching & Pull Request Policy (Mandatory)

`master` is protected by an active GitHub Ruleset that blocks direct pushes, force pushes, and branch deletion (including for repository admins) and requires Pull Requests with all review threads resolved. In addition, the following repository conventions apply to all agents:

1. **Never commit or push directly to `master`.**
2. **Never switch branches in the shared main checkout.** Isolate every task in a dedicated git worktree branched off `origin/master` and install dependencies inside it:
   ```bash
   git fetch origin
   git worktree add -b <type>/<short-slug> ../playwithrio-<short-slug> origin/master
   cd ../playwithrio-<short-slug> && bun install
   ```
3. Run `bun run check` inside the worktree before opening a Pull Request (team convention).
4. Push the feature branch and open a Pull Request targeting `master` (`gh pr create --base master`).
5. Once all review threads are resolved, squash-merge from the main checkout and clean up the worktree, local branch, remote branch, and remote-tracking refs:
   ```bash
   gh pr merge <number> --squash
   git worktree remove ../playwithrio-<short-slug>
   git branch -D <type>/<short-slug>
   git push origin --delete <type>/<short-slug>   # if remote branch was not auto-deleted
   git fetch --prune
   ```

---

## 7. Verification Commands

Run these commands after any meaningful change:

```bash
bun run typecheck   # Strict TypeScript check (tsc --noEmit)
bun run build       # Client + SSR + Netlify production build
bun run check       # Runs both typecheck and build
bun run dev         # Local dev server on http://localhost:3000
```

Before concluding a task that adds server code, verify that `dist/client/` contains zero references to `*.server.ts`, `node:crypto`, or server environment secrets.

---

## 8. Deep Reference Docs

- [README.md](README.md) — Human overview and quick start
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Layered architecture diagram and boundary rationale
- [docs/CREATING_A_PROJECT.md](docs/CREATING_A_PROJECT.md) — Step-by-step project creation guide and template
- [docs/REUSABLE_KITS.md](docs/REUSABLE_KITS.md) — Reusable kit catalog and cross-project export workflow
- [docs/BACKEND_AND_AUTH.md](docs/BACKEND_AND_AUTH.md) — Adding databases, persistent APIs, and authentication behind `src/platform/`
