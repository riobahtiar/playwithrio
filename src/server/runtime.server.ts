import { createHash, randomUUID } from 'node:crypto'
import { createServerOnlyFn } from '@tanstack/react-start'
import type { RuntimeSummary } from '~/lib/schemas'

/**
 * Explicit server-only boundary using `createServerOnlyFn`.
 * Any attempt to execute these helpers on the client throws at runtime,
 * and server-only imports (`node:crypto`, `process.env`) stay out of client bundles.
 */
export const readServerRuntimeInfo = createServerOnlyFn((): RuntimeSummary => {
  const isBun = typeof (globalThis as { Bun?: unknown }).Bun !== 'undefined'
  const isNetlify = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME)

  const runtime = isBun
    ? `Bun ${(globalThis as { Bun?: { version?: string } }).Bun?.version ?? 'dev'}`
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

export const createServerId = createServerOnlyFn((prefix: string): string => {
  return `${prefix}_${randomUUID().slice(0, 8)}`
})

export const sleepOnServer = createServerOnlyFn((ms: number) => {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })
})
