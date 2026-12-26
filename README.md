# PlayWithRio — TanStack Start + Bun + Netlify

A TanStack Start application demonstrating file-based TanStack Router routes, Zod-validated search params, route loaders, typed server functions, full-document SSR, streaming, explicit server-only boundaries, and per-route SSR modes—developed with **Bun** and deployed to **Netlify** without changing the application model.

## Architecture

| Route | SSR Mode | Key Capabilities |
| :--- | :--- | :--- |
| `/` | `ssr: true` | Full-document SSR, critical loader metrics, `defer()` + `<Suspense>`/`<Await>` streamed activity feed, typed `POST` server function |
| `/releases` | `ssr: true` | Zod `validateSearch` with `.catch()` fallback defaults, `loaderDeps`, typed `GET` server function, semantic `<search>` filtering & pagination |
| `/releases/$releaseId` | `ssr: true` | Dynamic param route, dynamic `head()` metadata, `defer()` streamed audit checks, typed `POST` mutations + `router.invalidate()` |
| `/telemetry` | `ssr: 'data-only'` | Server-side loader data serialized into the document while the HiDPI `<canvas>` chart mounts strictly client-side |
| `/workbench` | `ssr: false` | Client-only SPA route for `localStorage` state + on-demand `POST` server function boundary tester |
| `/api/health` | Server Route | Portable TanStack Start `server.handlers.GET` JSON health endpoint |

### Explicit Server-Only Boundaries

- `src/server/runtime.server.ts`: Wraps `node:crypto` and `process.env` access inside `createServerOnlyFn` so server-only modules never leak into client bundles.
- `src/server/releases.server.ts`: Domain logic and server data store behind `createServerOnlyFn`.
- `src/server/releases.functions.ts`: Typed RPC boundary using `createServerFn` + `.inputValidator(zodSchema)` + `createMiddleware`.

### Runtime Portability (Bun Dev → Netlify Prod)

- `vite.config.ts` attaches `@netlify/vite-plugin-tanstack-start` alongside `tanstackStart()`, `viteReact()`, and `@tailwindcss/vite`.
- `netlify.toml` configures `bun run build` and `dist/client`.
- Zero Netlify-specific APIs appear inside `src/routes/` or `src/server/`.

## Commands

```bash
bun install
bun run dev        # Start local dev server on http://localhost:3000
bun run typecheck  # Run TypeScript strict type checking
bun run build      # Build client + Netlify serverless output
bun run check      # Typecheck + production build
```
