import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { SsrModeBadge } from '~/components/StatusBadge'
import { getTelemetrySnapshotFn } from '~/server/releases.functions'

/**
 * `ssr: 'data-only'`:
 * - The route `loader` runs on the server and serializes its payload into the document.
 * - The component renders strictly on the client, so browser-only APIs (`<canvas>`,
 *   `window.devicePixelRatio`, `ResizeObserver`, `Intl` local timezone) can be used
 *   directly without SSR hydration mismatches.
 */
export const Route = createFileRoute('/telemetry')({
  ssr: 'data-only',
  loader: async () => {
    return await getTelemetrySnapshotFn()
  },
  head: () => ({
    meta: [
      { title: 'Telemetry (Data-Only SSR) — PlayWithRio' },
      {
        name: 'description',
        content:
          'Demonstrates ssr: "data-only" where route loaders execute on the server while browser-only canvas charts mount strictly on the client.',
      },
    ],
  }),
  component: TelemetryPage,
})

function TelemetryPage() {
  const snapshot = Route.useLoaderData()
  const router = useRouter()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  // Safe to read browser APIs directly because `ssr: 'data-only'` never server-renders this component
  const clientEnv = {
    dpr: window.devicePixelRatio || 1,
    viewport: `${window.innerWidth} × ${window.innerHeight}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const draw = () => {
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const dpr = window.devicePixelRatio || 1
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.scale(dpr, dpr)

      ctx.clearRect(0, 0, width, height)

      const points = snapshot.points
      const maxVal = Math.max(...points.map((p) => p.p95Ms), 140)
      const pad = { top: 20, right: 16, bottom: 28, left: 42 }
      const chartW = Math.max(width - pad.left - pad.right, 10)
      const chartH = Math.max(height - pad.top - pad.bottom, 10)

      // Horizontal grid lines
      ctx.strokeStyle = '#e2e8f0'
      ctx.lineWidth = 1
      ctx.font = '11px ui-monospace, SFMono-Regular, monospace'
      ctx.fillStyle = '#64748b'
      for (let i = 0; i <= 3; i++) {
        const y = pad.top + (chartH / 3) * i
        const val = Math.round(maxVal - (maxVal / 3) * i)
        ctx.beginPath()
        ctx.moveTo(pad.left, y)
        ctx.lineTo(width - pad.right, y)
        ctx.stroke()
        ctx.fillText(`${val}ms`, 4, y + 4)
      }

      const drawSeries = (
        values: number[],
        stroke: string,
        fill?: string,
      ) => {
        ctx.beginPath()
        values.forEach((value, index) => {
          const x =
            pad.left + (index / Math.max(values.length - 1, 1)) * chartW
          const y = pad.top + chartH - (value / maxVal) * chartH
          if (index === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        })
        ctx.strokeStyle = stroke
        ctx.lineWidth = 2.25
        ctx.stroke()

        if (fill) {
          ctx.lineTo(pad.left + chartW, pad.top + chartH)
          ctx.lineTo(pad.left, pad.top + chartH)
          ctx.closePath()
          ctx.fillStyle = fill
          ctx.fill()
        }
      }

      drawSeries(
        points.map((p) => p.p95Ms),
        '#0f766e',
        'rgba(15, 118, 110, 0.10)',
      )
      drawSeries(
        points.map((p) => p.p50Ms),
        '#0284c7',
      )
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [snapshot])

  async function handleRefresh() {
    setRefreshing(true)
    try {
      await router.invalidate()
    } finally {
      setRefreshing(false)
    }
  }

  const latest = snapshot.points[snapshot.points.length - 1]

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <SsrModeBadge mode="ssr: 'data-only'" />
            <span className="font-mono text-xs text-slate-500">
              Server loader + Client-only Canvas UI
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Edge &amp; SSR Latency Telemetry
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Initial telemetry was fetched on the server during navigation, while this
            HiDPI <code className="font-mono">&lt;canvas&gt;</code> visualization
            rendered exclusively on the client using{' '}
            <code className="font-mono">window.devicePixelRatio</code> and{' '}
            <code className="font-mono">ResizeObserver</code>.
          </p>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={handleRefresh}
          className="min-h-11 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
        >
          {refreshing ? 'Refreshing…' : 'Refresh snapshot'}
        </button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Latest p95" value={`${latest?.p95Ms ?? 0} ms`} />
        <StatTile label="Latest p50" value={`${latest?.p50Ms ?? 0} ms`} />
        <StatTile label="Throughput" value={`${latest?.rpm ?? 0} rpm`} />
        <StatTile label="Cache Hit" value={`${latest?.cacheHitPct ?? 0}%`} />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Latency Window (p95 vs p50)
            </h2>
            <p className="text-xs text-slate-500">
              Teal = p95 latency · Sky = p50 latency
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500">
            Snapshot: {snapshot.generatedAt}
          </span>
        </div>

        <div className="mt-4 h-64 w-full">
          <canvas
            ref={canvasRef}
            aria-label="Latency chart showing p95 and p50 response times over the last 16 minutes"
            className="h-full w-full"
          />
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            Server Loader Origin
          </h2>
          <dl className="mt-3 space-y-2 font-mono text-xs">
            <Row label="Runtime" value={snapshot.runtime.runtime} />
            <Row label="Region" value={snapshot.runtime.region} />
            <Row label="Request ID" value={snapshot.runtime.requestId} />
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            Client-Only Browser Context
          </h2>
          <dl className="mt-3 space-y-2 font-mono text-xs">
            <Row label="devicePixelRatio" value={`${clientEnv.dpr}x`} />
            <Row label="Viewport" value={clientEnv.viewport} />
            <Row label="Local Timezone" value={clientEnv.timezone} />
          </dl>
        </section>
      </div>
    </div>
  )
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 font-mono text-2xl font-semibold text-slate-900">
        {value}
      </p>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 pb-1.5 last:border-0 last:pb-0">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-slate-900">{value}</dd>
    </div>
  )
}
