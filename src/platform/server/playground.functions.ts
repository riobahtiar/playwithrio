import { createMiddleware, createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { getServerAuthSession } from '~/platform/auth/session.server'
import {
  getPlaygroundInsightsFromServer,
  listPresetsForProject,
  savePresetOnServer,
} from '~/platform/backend/store.server'
import {
  readServerRuntimeInfo,
  signServerPayload,
} from '~/platform/server/runtime.server'
import {
  catalogSearchSchema,
  savePresetInputSchema,
  serverPingInputSchema,
} from '~/platform/types'
import {
  PROJECT_MANIFESTS,
  filterProjectManifests,
  getCategorySummaries,
  getProjectManifestBySlug,
} from '~/projects/registry'

/**
 * Server-only function middleware that measures RPC execution duration.
 */
const timingMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const startedAt = performance.now()
    const result = await next()
    return {
      ...result,
      serverDurationMs: Math.round(performance.now() - startedAt),
    }
  },
)

/**
 * Returns the filtered playground catalog, category summaries, auth session,
 * and server runtime metadata for the homepage Playground Manager (`/`).
 */
export const getPlaygroundCatalogFn = createServerFn({ method: 'GET' })
  .middleware([timingMiddleware])
  .validator(catalogSearchSchema)
  .handler(async ({ data }) => {
    const [session] = await Promise.all([getServerAuthSession()])
    return {
      projects: filterProjectManifests(data),
      totalProjects: PROJECT_MANIFESTS.length,
      categories: getCategorySummaries(),
      session,
      runtime: readServerRuntimeInfo(),
    }
  })

/**
 * Returns asynchronous playground insights meant to be deferred and streamed
 * via `<Suspense>` + `<Await>` without blocking initial SSR HTML.
 */
export const getPlaygroundInsightsFn = createServerFn({
  method: 'GET',
}).handler(async () => {
  return await getPlaygroundInsightsFromServer()
})

const slugInputSchema = z.object({
  slug: z.string().min(1),
})

/**
 * Loads a single project's manifest, server presets, adjacent navigation links,
 * and runtime diagnostics for `/projects/$slug` (`ssr: 'data-only'`).
 */
export const getProjectStageDataFn = createServerFn({ method: 'GET' })
  .validator(slugInputSchema)
  .handler(async ({ data }) => {
    const manifest = getProjectManifestBySlug(data.slug) ?? null
    if (!manifest) {
      return {
        manifest: null,
        presets: [],
        neighbors: { prev: null, next: null },
        runtime: readServerRuntimeInfo(),
      }
    }

    const index = PROJECT_MANIFESTS.findIndex((p) => p.slug === data.slug)
    const prev = index > 0 ? PROJECT_MANIFESTS[index - 1] ?? null : null
    const next =
      index >= 0 && index < PROJECT_MANIFESTS.length - 1
        ? PROJECT_MANIFESTS[index + 1] ?? null
        : null

    return {
      manifest,
      presets: listPresetsForProject(data.slug),
      neighbors: {
        prev: prev ? { slug: prev.slug, title: prev.title } : null,
        next: next ? { slug: next.slug, title: next.title } : null,
      },
      runtime: readServerRuntimeInfo(),
    }
  })

/**
 * Persists a user-configured scene preset on the server behind Zod validation.
 */
export const saveProjectPresetFn = createServerFn({ method: 'POST' })
  .validator(savePresetInputSchema)
  .handler(async ({ data }) => {
    const manifest = getProjectManifestBySlug(data.projectSlug)
    if (!manifest) {
      throw new Error(`Unknown project slug "${data.projectSlug}".`)
    }
    return savePresetOnServer(data)
  })

/**
 * Signs a payload strictly on the server via `signServerPayload` (`node:crypto`)
 * so developers can verify server-only boundary isolation from `/sandbox`.
 */
export const pingServerBoundaryFn = createServerFn({ method: 'POST' })
  .validator(serverPingInputSchema)
  .handler(async ({ data }) => {
    return {
      echo: data.message,
      signature: signServerPayload(data.message),
      runtime: readServerRuntimeInfo(),
    }
  })
