import { createServerOnlyFn } from '@tanstack/react-start'
import type {
  ActivityEvent,
  AuditCheck,
  CreateReleaseInput,
  ReleaseRecord,
  ReleaseStatus,
  ReleasesSearch,
  TelemetrySnapshot,
} from '~/lib/schemas'
import {
  createServerId,
  readServerRuntimeInfo,
  sleepOnServer,
} from '~/server/runtime.server'

const INITIAL_RELEASES: ReleaseRecord[] = [
  {
    id: 'rel-240',
    version: 'v2.4.0',
    title: 'Streaming SSR hydration & deferred activity boundaries',
    environment: 'production',
    status: 'production',
    owner: 'Rio',
    commitSha: '9f4c12a',
    p95LatencyMs: 118,
    errorRatePct: 0.04,
    summary:
      'Enabled out-of-order streaming for non-critical route panels while keeping primary document HTML blocking-free.',
    deployedAt: '2026-12-26T10:15:00.000Z',
    notes: [
      {
        id: 'note-1',
        author: 'Rio',
        message: 'Verified full-document SSR TTFB under 120ms across preview and prod.',
        createdAt: '2026-12-26T10:22:00.000Z',
      },
    ],
  },
  {
    id: 'rel-239',
    version: 'v2.3.9',
    title: 'Explicit server-only crypto & environment boundary hardening',
    environment: 'production',
    status: 'production',
    owner: 'Nadia',
    commitSha: '6b2e80d',
    p95LatencyMs: 132,
    errorRatePct: 0.08,
    summary:
      'Isolated node:crypto and secret access inside createServerOnlyFn modules to guarantee zero client bundle leakage.',
    deployedAt: '2026-12-25T16:40:00.000Z',
    notes: [
      {
        id: 'note-2',
        author: 'Nadia',
        message: 'Client bundle audit confirmed zero node:* imports.',
        createdAt: '2026-12-25T17:05:00.000Z',
      },
    ],
  },
  {
    id: 'rel-241-rc1',
    version: 'v2.4.1-rc.1',
    title: 'Data-only SSR canvas sparklines for client telemetry',
    environment: 'staging',
    status: 'staging',
    owner: 'Devon',
    commitSha: '3d91f4c',
    p95LatencyMs: 96,
    errorRatePct: 0.12,
    summary:
      'Switched the telemetry route to ssr: "data-only" so loaders still execute on the server while canvas mounts purely client-side.',
    deployedAt: '2026-12-26T14:05:00.000Z',
    notes: [],
  },
  {
    id: 'rel-238',
    version: 'v2.3.8',
    title: 'Zod-validated search params & loaderDeps caching',
    environment: 'production',
    status: 'production',
    owner: 'Rio',
    commitSha: '1a88e0b',
    p95LatencyMs: 141,
    errorRatePct: 0.05,
    summary:
      'Added resilient search param parsing with fallback defaults so malformed query strings never break SSR.',
    deployedAt: '2026-12-24T09:30:00.000Z',
    notes: [],
  },
  {
    id: 'rel-242-alpha',
    version: 'v2.5.0-alpha.1',
    title: 'Local-first workbench route with SPA mode',
    environment: 'preview',
    status: 'draft',
    owner: 'Sora',
    commitSha: 'e04b77a',
    p95LatencyMs: 84,
    errorRatePct: 0.0,
    summary:
      'Introduced ssr: false for browser-local scratchpad state while reusing typed server functions for on-demand pings.',
    deployedAt: '2026-12-26T15:10:00.000Z',
    notes: [],
  },
  {
    id: 'rel-237',
    version: 'v2.3.7',
    title: 'Legacy cache header experiment',
    environment: 'staging',
    status: 'rolled-back',
    owner: 'Devon',
    commitSha: '77c041e',
    p95LatencyMs: 245,
    errorRatePct: 1.42,
    summary:
      'Rolled back aggressive stale-while-revalidate headers that delayed release status updates on detail pages.',
    deployedAt: '2026-12-23T19:00:00.000Z',
    notes: [
      {
        id: 'note-3',
        author: 'Devon',
        message: 'Reverted cleanly; p95 latency returned to baseline within 2 minutes.',
        createdAt: '2026-12-23T19:18:00.000Z',
      },
    ],
  },
]

const INITIAL_ACTIVITY: ActivityEvent[] = [
  {
    id: 'act-1',
    releaseId: 'rel-241-rc1',
    version: 'v2.4.1-rc.1',
    actor: 'Devon',
    action: 'Promoted to staging with data-only SSR telemetry route',
    timestamp: '2026-12-26T14:06:00.000Z',
  },
  {
    id: 'act-2',
    releaseId: 'rel-240',
    version: 'v2.4.0',
    actor: 'Rio',
    action: 'Verified streaming HTML chunks on Netlify build target',
    timestamp: '2026-12-26T10:25:00.000Z',
  },
  {
    id: 'act-3',
    releaseId: 'rel-239',
    version: 'v2.3.9',
    actor: 'Nadia',
    action: 'Audited server-only module boundaries across all routes',
    timestamp: '2026-12-25T17:10:00.000Z',
  },
  {
    id: 'act-4',
    releaseId: 'rel-237',
    version: 'v2.3.7',
    actor: 'Devon',
    action: 'Rolled back staging cache header experiment',
    timestamp: '2026-12-23T19:18:00.000Z',
  },
]

// Process-scoped in-memory store (lives strictly behind server-only helpers)
const releaseStore: ReleaseRecord[] = structuredClone(INITIAL_RELEASES)
const activityStore: ActivityEvent[] = structuredClone(INITIAL_ACTIVITY)

const PAGE_SIZE = 4

export const getDashboardOverviewFromServer = createServerOnlyFn(() => {
  const total = releaseStore.length
  const inProduction = releaseStore.filter((r) => r.status === 'production').length
  const inStaging = releaseStore.filter((r) => r.status === 'staging').length
  const avgP95Ms = Math.round(
    releaseStore.reduce((sum, r) => sum + r.p95LatencyMs, 0) / Math.max(total, 1),
  )

  return {
    metrics: {
      total,
      inProduction,
      inStaging,
      avgP95Ms,
    },
    featuredReleases: releaseStore.slice(0, 3),
    runtime: readServerRuntimeInfo(),
  }
})

export const getStreamedActivityFromServer = createServerOnlyFn(async () => {
  // Intentional server delay to demonstrate non-blocking streaming SSR
  await sleepOnServer(350)
  return {
    events: activityStore.slice(0, 6),
    streamedAt: new Date().toISOString(),
  }
})

export const queryReleasesFromServer = createServerOnlyFn(
  (search: ReleasesSearch) => {
    const query = search.q.trim().toLowerCase()

    const filtered = releaseStore.filter((item) => {
      if (search.status !== 'all' && item.status !== search.status) return false
      if (search.env !== 'all' && item.environment !== search.env) return false
      if (!query) return true

      return (
        item.version.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        item.owner.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query)
      )
    })

    const sorted = [...filtered].sort((a, b) => {
      switch (search.sort) {
        case 'oldest':
          return a.deployedAt.localeCompare(b.deployedAt)
        case 'latency':
          return a.p95LatencyMs - b.p95LatencyMs
        case 'version':
          return b.version.localeCompare(a.version, undefined, { numeric: true })
        case 'newest':
        default:
          return b.deployedAt.localeCompare(a.deployedAt)
      }
    })

    const totalItems = sorted.length
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
    const safePage = Math.min(search.page, totalPages)
    const start = (safePage - 1) * PAGE_SIZE
    const items = sorted.slice(start, start + PAGE_SIZE)

    return {
      items,
      pagination: {
        page: safePage,
        pageSize: PAGE_SIZE,
        totalItems,
        totalPages,
      },
      runtime: readServerRuntimeInfo(),
    }
  },
)

export const getReleaseByIdFromServer = createServerOnlyFn(
  (releaseId: string): ReleaseRecord | null => {
    return releaseStore.find((item) => item.id === releaseId) ?? null
  },
)

export const getReleaseAuditsFromServer = createServerOnlyFn(
  async (releaseId: string): Promise<{ checks: AuditCheck[]; completedAt: string }> => {
    // Simulated slow verification pipeline streamed after initial SSR HTML
    await sleepOnServer(420)
    const release = releaseStore.find((item) => item.id === releaseId)
    const isHealthy = release ? release.errorRatePct < 0.5 : false

    return {
      completedAt: new Date().toISOString(),
      checks: [
        {
          id: 'chk-ssr',
          label: 'Full-document SSR markup & head metadata',
          category: 'ssr',
          passed: true,
          detail: 'Document shell, title, and meta tags streamed on first flush.',
          durationMs: 42,
        },
        {
          id: 'chk-boundary',
          label: 'Server-only boundary isolation',
          category: 'security',
          passed: true,
          detail: 'Zero node:* or secret env references in client bundle.',
          durationMs: 68,
        },
        {
          id: 'chk-error-budget',
          label: 'Error rate within SLO (< 0.50%)',
          category: 'edge',
          passed: isHealthy,
          detail: release
            ? `Observed ${release.errorRatePct.toFixed(2)}% error rate (${release.p95LatencyMs}ms p95).`
            : 'Release not found.',
          durationMs: 115,
        },
        {
          id: 'chk-runtime',
          label: 'Portable runtime target (Bun dev / Netlify prod)',
          category: 'bundle',
          passed: true,
          detail: 'Application routes and server functions contain zero platform-specific code.',
          durationMs: 54,
        },
      ],
    }
  },
)

export const createReleaseOnServer = createServerOnlyFn(
  (input: CreateReleaseInput): ReleaseRecord => {
    const id = createServerId('rel')
    const now = new Date().toISOString()
    const record: ReleaseRecord = {
      id,
      version: input.version,
      title: input.title,
      environment: input.environment,
      status: input.environment === 'production' ? 'production' : input.environment === 'staging' ? 'staging' : 'draft',
      owner: input.owner,
      commitSha: createServerId('').slice(1, 8),
      p95LatencyMs: 92 + (releaseStore.length * 7) % 45,
      errorRatePct: 0.02,
      summary: input.summary,
      deployedAt: now,
      notes: [],
    }

    releaseStore.unshift(record)
    activityStore.unshift({
      id: createServerId('act'),
      releaseId: record.id,
      version: record.version,
      actor: record.owner,
      action: `Created ${record.environment} release: ${record.title}`,
      timestamp: now,
    })

    return record
  },
)

export const updateReleaseStatusOnServer = createServerOnlyFn(
  (releaseId: string, status: ReleaseStatus): ReleaseRecord | null => {
    const release = releaseStore.find((item) => item.id === releaseId)
    if (!release) return null

    release.status = status
    activityStore.unshift({
      id: createServerId('act'),
      releaseId: release.id,
      version: release.version,
      actor: release.owner,
      action: `Updated release status to ${status}`,
      timestamp: new Date().toISOString(),
    })

    return release
  },
)

export const addReleaseNoteOnServer = createServerOnlyFn(
  (releaseId: string, author: string, message: string): ReleaseRecord | null => {
    const release = releaseStore.find((item) => item.id === releaseId)
    if (!release) return null

    const now = new Date().toISOString()
    release.notes.unshift({
      id: createServerId('note'),
      author,
      message,
      createdAt: now,
    })

    activityStore.unshift({
      id: createServerId('act'),
      releaseId: release.id,
      version: release.version,
      actor: author,
      action: `Added note on ${release.version}`,
      timestamp: now,
    })

    return release
  },
)

export const getTelemetrySnapshotFromServer = createServerOnlyFn(
  (): TelemetrySnapshot => {
    const now = Date.now()
    const points = Array.from({ length: 16 }, (_, idx) => {
      const offsetMs = (15 - idx) * 60_000
      const wave = Math.sin(idx * 0.65) * 14
      const p50Ms = Math.round(44 + wave * 0.4 + (idx % 3) * 3)
      const p95Ms = Math.round(108 + wave + (idx % 4) * 5)
      const rpm = Math.round(420 + Math.cos(idx * 0.45) * 85 + idx * 4)
      const cacheHitPct = Number((94.2 + Math.sin(idx * 0.5) * 2.1).toFixed(1))

      return {
        timestamp: new Date(now - offsetMs).toISOString(),
        p50Ms,
        p95Ms,
        rpm,
        cacheHitPct,
      }
    })

    return {
      generatedAt: new Date(now).toISOString(),
      runtime: readServerRuntimeInfo(),
      points,
      regionBreakdown: [
        { region: 'us-east (iad)', sharePct: 44, p95Ms: 98 },
        { region: 'eu-central (fra)', sharePct: 31, p95Ms: 114 },
        { region: 'ap-southeast (sin)', sharePct: 25, p95Ms: 129 },
      ],
    }
  },
)
