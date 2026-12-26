import { createHash, randomUUID } from 'node:crypto'
import { createServerOnlyFn } from '@tanstack/react-start'
import type { RuntimeSummary } from '~/platform/types'

/**
 * Reads neutral server runtime diagnostics behind an explicit `createServerOnlyFn`
 * boundary so `node:crypto` and `process.env` never leak into client bundles.
 */
export const readServerRuntimeInfo = createServerOnlyFn((): RuntimeSummary => {
  const bunRuntime = (globalThis as { Bun?: { version?: string } }).Bun
  const isNetlify = Boolean(
    process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME,
  )

  const runtime = bunRuntime
    ? `Bun ${bunRuntime.version ?? 'dev'}`
    : isNetlify
      ? 'Netlify Serverless Runtime'
      : 'Node.js Runtime'

  return {
    runtime,
    nodeVersion: process.version,
    region: process.env.AWS_REGION ?? process.env.NETLIFY_REGION ?? 'local-dev',
    serverTimestamp: new Date().toISOString(),
    requestId: randomUUID().slice(0, 8),
  }
})

/**
 * Signs an arbitrary payload on the server using a server-only environment secret.
 * Used by the `/sandbox` route to verify explicit server boundary isolation.
 */
export const signServerPayload = createServerOnlyFn((payload: string) => {
  const secret = process.env.APP_SIGNING_SECRET ?? 'dev-ephemeral-signing-key'
  const digest = createHash('sha256')
    .update(`${secret}:${payload}`)
    .digest('hex')
    .slice(0, 16)

  return {
    digest,
    algorithm: 'sha256-truncated',
    signedAt: new Date().toISOString(),
  }
})

/**
 * Generates a prefixed server-side identifier.
 */
export const createServerId = createServerOnlyFn((prefix: string): string => {
  return `${prefix}_${randomUUID().slice(0, 8)}`
})

/**
 * Delays execution on the server (used to demonstrate non-blocking streaming SSR).
 */
export const sleepOnServer = createServerOnlyFn((ms: number) => {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })
})
