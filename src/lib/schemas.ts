import { z } from 'zod'

export const RELEASE_STATUSES = [
  'draft',
  'staging',
  'production',
  'rolled-back',
] as const

export const RELEASE_ENVIRONMENTS = [
  'preview',
  'staging',
  'production',
] as const

export const RELEASE_SORT_OPTIONS = [
  'newest',
  'oldest',
  'latency',
  'version',
] as const

export const releaseStatusSchema = z.enum(RELEASE_STATUSES)
export const releaseEnvironmentSchema = z.enum(RELEASE_ENVIRONMENTS)
export const releaseSortSchema = z.enum(RELEASE_SORT_OPTIONS)

export type ReleaseStatus = z.infer<typeof releaseStatusSchema>
export type ReleaseEnvironment = z.infer<typeof releaseEnvironmentSchema>
export type ReleaseSort = z.infer<typeof releaseSortSchema>

/**
 * Validated search params for `/releases`.
 * Every field uses `.catch(...)` so malformed URLs safely fall back to valid defaults.
 */
export const releasesSearchSchema = z.object({
  q: z.string().max(80).optional().default('').catch(''),
  status: z.enum(['all', ...RELEASE_STATUSES]).default('all').catch('all'),
  env: z.enum(['all', ...RELEASE_ENVIRONMENTS]).default('all').catch('all'),
  sort: releaseSortSchema.default('newest').catch('newest'),
  page: z.coerce.number().int().min(1).default(1).catch(1),
})

export type ReleasesSearch = z.infer<typeof releasesSearchSchema>

export const createReleaseInputSchema = z.object({
  version: z
    .string()
    .trim()
    .regex(/^v\d+\.\d+\.\d+(-[a-z0-9.]+)?$/i, 'Use semver format like v2.5.0'),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(90),
  environment: releaseEnvironmentSchema,
  owner: z.string().trim().min(2, 'Owner name is required').max(40),
  summary: z.string().trim().min(8, 'Provide a short summary (8+ chars)').max(280),
})

export type CreateReleaseInput = z.infer<typeof createReleaseInputSchema>

export const updateReleaseStatusInputSchema = z.object({
  releaseId: z.string().min(1),
  status: releaseStatusSchema,
})

export const addReleaseNoteInputSchema = z.object({
  releaseId: z.string().min(1),
  author: z.string().trim().min(2, 'Author is required').max(40),
  message: z.string().trim().min(3, 'Note must be at least 3 characters').max(240),
})

export const serverPingInputSchema = z.object({
  message: z.string().trim().min(1, 'Enter a message to sign').max(160),
})

export interface ReleaseNote {
  id: string
  author: string
  message: string
  createdAt: string
}

export interface ReleaseRecord {
  id: string
  version: string
  title: string
  environment: ReleaseEnvironment
  status: ReleaseStatus
  owner: string
  commitSha: string
  p95LatencyMs: number
  errorRatePct: number
  summary: string
  deployedAt: string
  notes: ReleaseNote[]
}

export interface AuditCheck {
  id: string
  label: string
  category: 'ssr' | 'security' | 'bundle' | 'edge'
  passed: boolean
  detail: string
  durationMs: number
}

export interface ActivityEvent {
  id: string
  releaseId: string
  version: string
  actor: string
  action: string
  timestamp: string
}

export interface RuntimeSummary {
  runtime: string
  nodeVersion: string
  region: string
  serverTimestamp: string
  requestId: string
}

export interface TelemetryPoint {
  timestamp: string
  p50Ms: number
  p95Ms: number
  rpm: number
  cacheHitPct: number
}

export interface TelemetrySnapshot {
  generatedAt: string
  runtime: RuntimeSummary
  points: TelemetryPoint[]
  regionBreakdown: Array<{
    region: string
    sharePct: number
    p95Ms: number
  }>
}
