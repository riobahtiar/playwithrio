import { createMiddleware, createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import {
  addReleaseNoteInputSchema,
  createReleaseInputSchema,
  releasesSearchSchema,
  serverPingInputSchema,
  updateReleaseStatusInputSchema,
} from '~/lib/schemas'
import {
  addReleaseNoteOnServer,
  createReleaseOnServer,
  getDashboardOverviewFromServer,
  getReleaseAuditsFromServer,
  getReleaseByIdFromServer,
  getStreamedActivityFromServer,
  getTelemetrySnapshotFromServer,
  queryReleasesFromServer,
  updateReleaseStatusOnServer,
} from '~/server/releases.server'
import { readServerRuntimeInfo, signServerPayload } from '~/server/runtime.server'

/**
 * Reusable server function middleware that records execution metadata
 * strictly on the server side of the RPC boundary.
 */
const serverTimingMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const startedAt = performance.now()
    const result = await next()
    const durationMs = Math.round(performance.now() - startedAt)
    return {
      ...result,
      serverDurationMs: durationMs,
    }
  },
)

export const getDashboardOverviewFn = createServerFn({ method: 'GET' })
  .middleware([serverTimingMiddleware])
  .handler(async () => {
    return getDashboardOverviewFromServer()
  })

export const getStreamedActivityFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    return await getStreamedActivityFromServer()
  },
)

export const listReleasesFn = createServerFn({ method: 'GET' })
  .validator(releasesSearchSchema)
  .handler(async ({ data }) => {
    return queryReleasesFromServer(data)
  })

const releaseIdInputSchema = z.object({
  releaseId: z.string().min(1),
})

export const getReleaseDetailFn = createServerFn({ method: 'GET' })
  .validator(releaseIdInputSchema)
  .handler(async ({ data }) => {
    const release = getReleaseByIdFromServer(data.releaseId)
    return {
      release,
      runtime: readServerRuntimeInfo(),
    }
  })

export const getReleaseAuditStreamFn = createServerFn({ method: 'GET' })
  .validator(releaseIdInputSchema)
  .handler(async ({ data }) => {
    return await getReleaseAuditsFromServer(data.releaseId)
  })

export const createReleaseFn = createServerFn({ method: 'POST' })
  .validator(createReleaseInputSchema)
  .handler(async ({ data }) => {
    return createReleaseOnServer(data)
  })

export const updateReleaseStatusFn = createServerFn({ method: 'POST' })
  .validator(updateReleaseStatusInputSchema)
  .handler(async ({ data }) => {
    const updated = updateReleaseStatusOnServer(data.releaseId, data.status)
    if (!updated) {
      throw new Error(`Release "${data.releaseId}" was not found.`)
    }
    return updated
  })

export const addReleaseNoteFn = createServerFn({ method: 'POST' })
  .validator(addReleaseNoteInputSchema)
  .handler(async ({ data }) => {
    const updated = addReleaseNoteOnServer(
      data.releaseId,
      data.author,
      data.message,
    )
    if (!updated) {
      throw new Error(`Release "${data.releaseId}" was not found.`)
    }
    return updated
  })

export const getTelemetrySnapshotFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    return getTelemetrySnapshotFromServer()
  },
)

export const pingServerFn = createServerFn({ method: 'POST' })
  .validator(serverPingInputSchema)
  .handler(async ({ data }) => {
    return {
      echo: data.message,
      signature: signServerPayload(data.message),
      runtime: readServerRuntimeInfo(),
    }
  })
