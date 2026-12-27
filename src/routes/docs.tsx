import { Await, Link, createFileRoute, defer } from '@tanstack/react-router'
import { Suspense, useId, useState, type FormEvent } from 'react'
import { CategoryBadge, SsrModeBadge } from '~/kits/ui'
import {
  getPlaygroundCatalogFn,
  getPlaygroundInsightsFn,
  pingServerBoundaryFn,
} from '~/platform/server/playground.functions'
import { serverPingInputSchema } from '~/platform/types'
import {
  PROJECT_MANIFESTS,
  getAllProjectReusableExports,
} from '~/projects/registry'

const SHARED_KITS = [
  {
    name: '~/kits/three',
    purpose:
      'Three.js WebGL stage, architectural lighting, PBR materials, and ground helpers',
    exports: [
      'ThreeStage — Full-viewport WebGLRenderer + OrbitControls + RAF + GPU disposal',
      'createStudioLighting — Morning / Noon / Golden Hour / Night shadow rigs',
      'createArchitecturalMaterials — Concrete, warm timber, dark steel, plaster, water, glass',
      'createArchitecturalGround — Shadow-receiving ground plane + metric grid',
      'disposeObjectTree — Recursive Three.js geometry/material cleanup',
    ],
  },
  {
    name: '~/kits/canvas2d',
    purpose: 'HiDPI 2D Canvas host for generative design and motion physics studies',
    exports: [
      'Canvas2DStage — Automatic DPR scaling, ResizeObserver sync, and clamped RAF loop',
    ],
  },
  {
    name: '~/kits/ui',
    purpose: 'Full-bleed StageShell, collapsible floating controls, and badges',
    exports: [
      'StageShell — Full-viewport canvas host with floating collapsible control drawer & fullscreen',
      'ControlSection, RangeControl, SegmentedControl, ToggleControl — Accessible HUD controls',
      'CategoryBadge, EngineBadge, ProjectStatusBadge, SsrModeBadge — Metadata badges',
    ],
  },
] as const

const API_ENDPOINTS = [
  {
    method: 'GET',
    path: '/api/health',
    description:
      'Portable JSON health check returning service status, registered project count, and runtime metadata.',
    source: 'src/routes/api/health.ts',
  },
  {
    method: 'RPC GET',
    path: 'getPlaygroundCatalogFn',
    description:
      'Returns filtered project manifests, category summaries, auth session, and runtime info validated by catalogSearchSchema.',
    source: 'src/platform/server/playground.functions.ts',
  },
  {
    method: 'RPC GET',
    path: 'getProjectStageDataFn',
    description:
      'Loads a project manifest, saved server presets, adjacent links, and runtime metadata for /projects/$slug.',
    source: 'src/platform/server/playground.functions.ts',
  },
  {
    method: 'RPC POST',
    path: 'saveProjectPresetFn',
    description:
      'Persists a named scene preset on the server behind Zod savePresetInputSchema validation.',
    source: 'src/platform/server/playground.functions.ts',
  },
  {
    method: 'RPC POST',
    path: 'pingServerBoundaryFn',
    description:
      'Signs an arbitrary payload strictly on the server via node:crypto behind createServerOnlyFn.',
    source: 'src/platform/server/playground.functions.ts',
  },
] as const

/**
 * Technical Documentation, API Reference & Kits Hub (`/docs`).
 *
 * Keeps all engineering notes, SSR strategy details, API endpoints, reusable
 * kit catalogs, and server-boundary testing cleanly separated from the main
 * creative viewer UI.
 */
export const Route = createFileRoute('/docs')({
  ssr: true,
  loader: async () => {
    const catalog = await getPlaygroundCatalogFn({ data: {} })
    return {
      runtime: catalog.runtime,
      session: catalog.session,
      totalProjects: catalog.totalProjects,
      insightsStream: defer(getPlaygroundInsightsFn()),
    }
  },
  head: () => ({
    meta: [
      { title: 'Technical Docs & API Reference — PlayWithRio' },
      {
        name: 'description',
        content:
          'Architecture overview, SSR modes, API endpoints, reusable Three.js and Canvas 2D kits, and server-only boundary testing for PlayWithRio.',
      },
    ],
  }),
  component: DocsPage,
})

function DocsPage() {
  const { runtime, session, totalProjects, insightsStream } =
    Route.useLoaderData()
  const crossProjectExports = getAllProjectReusableExports()
  const pingHeadingId = useId()

  const [payload, setPayload] = useState('verify:server-only-boundary')
  const [pingError, setPingError] = useState<string | null>(null)
  const [pinging, setPinging] = useState(false)
  const [pingResult, setPingResult] = useState<Awaited<
    ReturnType<typeof pingServerBoundaryFn>
  > | null>(null)

  async function handlePing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPingError(null)

    const parsed = serverPingInputSchema.safeParse({ message: payload })
    if (!parsed.success) {
      setPingError(parsed.error.issues[0]?.message ?? 'Invalid payload.')
      return
    }

    setPinging(true)
    try {
      const response = await pingServerBoundaryFn({ data: parsed.data })
      setPingResult(response)
    } catch (error) {
      setPingError(
        error instanceof Error ? error.message : 'Server ping failed.',
      )
    } finally {
      setPinging(false)
    }
  }

  return (
    <div className="space-y-8">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <SsrModeBadge mode="ssr: true" />
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-600">
                Developer &amp; API Reference
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Technical Documentation
            </h1>
            <p className="text-sm text-slate-600">
              All architecture notes, API endpoints, TanStack Start SSR modes,
              reusable kits, and cross-project exports live here so the main
              playground stays clean and visual.
            </p>
          </div>

          <div className="min-w-64 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-700">
            <p className="font-semibold text-slate-900">Server Runtime</p>
            <dl className="mt-2 space-y-1">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Runtime</dt>
                <dd>{runtime.runtime}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Region</dt>
                <dd>{runtime.region}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Projects</dt>
                <dd>{totalProjects} registered</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Session</dt>
                <dd>
                  {session.authenticated && session.user
                    ? session.user.name
                    : 'guest (auth-ready)'}
                </dd>
              </div>
            </dl>
            <div className="mt-2.5 border-t border-slate-200 pt-2">
              <Suspense
                fallback={
                  <span className="text-slate-500">Streaming server insights…</span>
                }
              >
                <Await promise={insightsStream}>
                  {(insights) => (
                    <span className="text-teal-800">
                      {insights.totalSavedPresets} saved presets · streamed
                    </span>
                  )}
                </Await>
              </Suspense>
            </div>
          </div>
        </div>
      </header>

      {/* Per-Route SSR Modes */}
      <section
        aria-labelledby="ssr-modes-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h2 id="ssr-modes-heading" className="text-lg font-semibold text-slate-900">
          Per-Route SSR Modes &amp; Runtime Strategy
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Local development runs purely on Bun (<code className="font-mono">bun dev</code>),
          while production builds target Netlify via{' '}
          <code className="font-mono">@netlify/vite-plugin-tanstack-start</code>{' '}
          without changing any route or application code.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2.5 pr-4">Route</th>
                <th className="py-2.5 pr-4">Mode</th>
                <th className="py-2.5">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-3 pr-4 font-mono text-xs">/</td>
                <td className="py-3 pr-4">
                  <SsrModeBadge mode="ssr: true" />
                </td>
                <td className="py-3">
                  Full-document SSR gallery with Zod-validated search params.
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono text-xs">/projects/$slug</td>
                <td className="py-3 pr-4">
                  <SsrModeBadge mode="ssr: 'data-only'" />
                </td>
                <td className="py-3">
                  Loads manifest, presets, and SEO metadata on the server while
                  WebGL/Canvas mounts strictly client-side.
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono text-xs">/docs</td>
                <td className="py-3 pr-4">
                  <SsrModeBadge mode="ssr: true" />
                </td>
                <td className="py-3">
                  Technical docs, API reference, shared kits, and streamed insights.
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono text-xs">/api/health</td>
                <td className="py-3 pr-4 font-mono text-xs text-slate-600">
                  Server Route
                </td>
                <td className="py-3">
                  Portable JSON health check endpoint (
                  <a
                    href="/api/health"
                    className="font-mono text-xs text-teal-700 underline underline-offset-4"
                  >
                    open /api/health
                  </a>
                  ).
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* API & Server Functions Reference */}
      <section
        aria-labelledby="api-ref-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h2 id="api-ref-heading" className="text-lg font-semibold text-slate-900">
          API &amp; Typed Server Functions
        </h2>
        <div className="mt-4 space-y-3">
          {API_ENDPOINTS.map((ep) => (
            <div
              key={ep.path}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-teal-700 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                    {ep.method}
                  </span>
                  <code className="font-mono text-sm font-semibold text-slate-900">
                    {ep.path}
                  </code>
                </div>
                <span className="font-mono text-xs text-slate-500">
                  {ep.source}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">{ep.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reusable Kits */}
      <section aria-labelledby="shared-kits-heading" className="space-y-4">
        <h2 id="shared-kits-heading" className="text-lg font-semibold text-slate-900">
          Reusable Kits (<code className="font-mono text-base">src/kits/</code>)
        </h2>

        <div className="grid gap-5 lg:grid-cols-3">
          {SHARED_KITS.map((kit) => (
            <article
              key={kit.name}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <h3 className="font-mono text-sm font-semibold text-teal-800">
                {kit.name}
              </h3>
              <p className="mt-1.5 text-xs text-slate-600">{kit.purpose}</p>
              <ul className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-700">
                {kit.exports.map((item) => (
                  <li key={item} className="leading-relaxed">
                    • {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Cross-Project Public Exports */}
      <section aria-labelledby="cross-exports-heading" className="space-y-4">
        <h2
          id="cross-exports-heading"
          className="text-lg font-semibold text-slate-900"
        >
          Public Cross-Project Exports (
          <code className="font-mono text-base">exports.ts</code>)
        </h2>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {crossProjectExports.map((exp) => (
            <article
              key={`${exp.ownerSlug}-${exp.symbol}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <CategoryBadge category={exp.category} />
                <Link
                  to="/projects/$slug"
                  params={{ slug: exp.ownerSlug }}
                  className="font-mono text-xs text-teal-700 hover:underline"
                >
                  {exp.ownerSlug}
                </Link>
              </div>
              <h3 className="mt-3 font-mono text-sm font-semibold text-slate-900">
                {exp.symbol}
              </h3>
              <p className="mt-1 text-xs text-slate-600">{exp.description}</p>
              <p className="mt-3 rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-700">
                import &#123; {exp.symbol} &#125; from &apos;{exp.importPath}&apos;
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Registered Projects Dependency Map */}
      <section
        aria-labelledby="project-map-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h2 id="project-map-heading" className="text-lg font-semibold text-slate-900">
          Project Registry &amp; Dependencies
        </h2>
        <div className="mt-4 space-y-3">
          {PROJECT_MANIFESTS.map((project) => (
            <div
              key={project.slug}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  to="/projects/$slug"
                  params={{ slug: project.slug }}
                  className="text-sm font-semibold text-teal-800 hover:underline"
                >
                  {project.title}
                </Link>
                <span className="font-mono text-xs text-slate-500">
                  src/projects/{project.slug}/ · {project.engine}
                </span>
              </div>
              <ul className="mt-2 space-y-1 font-mono text-xs text-slate-600">
                {project.uses.map((dep) => (
                  <li key={dep}>• {dep}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Server-Only Boundary Tester */}
      <section
        aria-labelledby={pingHeadingId}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h2 id={pingHeadingId} className="text-lg font-semibold text-slate-900">
          Server-Only Boundary Tester
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Invokes <code className="font-mono">pingServerBoundaryFn</code> (POST)
          backed by <code className="font-mono">createServerOnlyFn</code> in{' '}
          <code className="font-mono">src/platform/server/runtime.server.ts</code>.
        </p>

        <form
          method="POST"
          aria-labelledby={pingHeadingId}
          onSubmit={handlePing}
          noValidate
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex flex-1 flex-col gap-1">
            <label
              htmlFor="docs-boundary-payload"
              className="text-sm font-medium text-slate-800"
            >
              Payload to sign on server <span aria-hidden="true">*</span>
            </label>
            <input
              id="docs-boundary-payload"
              name="message"
              type="text"
              required
              value={payload}
              onChange={(e) => {
                setPayload(e.target.value)
                if (pingError) setPingError(null)
              }}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={Boolean(pingError)}
              aria-describedby={pingError ? 'docs-boundary-err' : undefined}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900"
            />
            {pingError && (
              <p id="docs-boundary-err" className="text-xs text-rose-700">
                {pingError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={pinging}
            className="min-h-11 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {pinging ? 'Signing…' : 'Test Server RPC'}
          </button>
        </form>

        {pingResult && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 rounded-xl border border-teal-200 bg-teal-50/60 p-4 font-mono text-xs text-slate-800"
          >
            <pre className="overflow-x-auto whitespace-pre-wrap">
              {JSON.stringify(pingResult, null, 2)}
            </pre>
          </div>
        )}
      </section>
    </div>
  )
}
