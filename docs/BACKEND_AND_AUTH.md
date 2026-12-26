# Backend, Persistence & Authentication Guide

PlayWithRio works immediately with zero external accounts or databases, while keeping clean server-only extension points under `src/platform/` so you can add a real database, user authentication, or third-party APIs later without refactoring individual playground projects.

## Platform Extension Points

| File | Responsibility | Current Adapter | Drop-in Production Upgrades |
| :--- | :--- | :--- | :--- |
| `src/platform/backend/store.server.ts` | Project presets & server insights persistence | In-memory store | PostgreSQL (Neon/Supabase), Turso/libSQL, Drizzle ORM, Cloudflare D1 |
| `src/platform/auth/session.server.ts` | Request session & user role resolution | Guest / optional `PLAYGROUND_DEV_USER` | Better Auth, Clerk, Auth.js, or custom HTTP-only session cookies |
| `src/platform/server/runtime.server.ts` | Server secrets, crypto, runtime metadata | `node:crypto` + `process.env` | Env-backed signing keys, telemetry exporters |
| `src/platform/server/playground.functions.ts` | Typed RPC boundary (`createServerFn`) | Zod `.validator(...)` + timing middleware | Auth-guard middleware, rate limiting, mutation handlers |

## Boundary Rules

1. **Always keep secrets and DB drivers inside `*.server.ts` wrapped in `createServerOnlyFn`.**
   - This guarantees Vite strips server code from `dist/client/` and prevents accidental client execution.
2. **Never call database or auth SDKs directly inside `src/projects/*`.**
   - Projects receive `presets` and callbacks (such as `onSavePreset`) as props from `/projects/$slug`, or call typed RPCs exported from `src/platform/server/playground.functions.ts`.
3. **Add Auth Protection with Server Middleware.**
   - Create an `authMiddleware` using `createMiddleware({ type: 'function' }).server(...)` that calls `getServerAuthSession()` and attaches `context.session` to protected `createServerFn` mutations (for example, restricting preset saving or admin publishing to signed-in creators).
4. **Declare Project Requirements in `meta.ts`.**
   - Each `ProjectManifest` supports an optional `capabilities` block:
     ```ts
     capabilities: {
       requiresBackend: true,
       requiresAuth: true,
       supportsPresets: true,
     }
     ```
   - The Playground Manager can use these flags to show sign-in prompts or capability badges before launching a project.
