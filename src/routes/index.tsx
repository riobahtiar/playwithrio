import {
  Await,
  Link,
  createFileRoute,
  defer,
  useRouter,
} from '@tanstack/react-router'
import { Suspense, useId, useState, type FormEvent } from 'react'
import { EnvBadge, SsrModeBadge, StatusBadge } from '~/components/StatusBadge'
import {
  RELEASE_ENVIRONMENTS,
  createReleaseInputSchema,
  type ReleaseEnvironment,
} from '~/lib/schemas'
import {
  createReleaseFn,
  getDashboardOverviewFn,
  getStreamedActivityFn,
} from '~/server/releases.functions'

export const Route = createFileRoute('/')({
  ssr: true,
  loader: async () => {
    const [overview] = await Promise.all([getDashboardOverviewFn()])
    return {
      overview,
      // Deferred promise streams out-of-order after the initial SSR HTML shell
      activityStream: defer(getStreamedActivityFn()),
    }
  },
  component: OverviewPage,
})

function OverviewPage() {
  const { overview, activityStream } = Route.useLoaderData()
  const router = useRouter()
  const formHeadingId = useId()

  const [version, setVersion] = useState('v2.5.0')
  const [title, setTitle] = useState('')
  const [environment, setEnvironment] = useState<ReleaseEnvironment>('staging')
  const [owner, setOwner] = useState('Rio')
  const [summary, setSummary] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  async function handleCreateRelease(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatusMessage(null)

    const parsed = createReleaseInputSchema.safeParse({
      version,
      title,
      environment,
      owner,
      summary,
    })

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        if (!nextErrors[key]) nextErrors[key] = issue.message
      }
      setFieldErrors(nextErrors)
      return
    }

    setFieldErrors({})
    setSubmitting(true)
    try {
      const created = await createReleaseFn({ data: parsed.data })
      setTitle('')
      setSummary('')
      setStatusMessage(`Created ${created.version} (${created.id}) via typed server function.`)
      await router.invalidate()
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : 'Failed to create release.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <SsrModeBadge mode="ssr: true" />
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-600">
                Full-document SSR + Streaming
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Release &amp; Runtime Architecture Workbench
            </h1>
            <p className="text-sm text-slate-600 sm:text-base">
              Built with TanStack Start file-based routing, Zod-validated search params,
              explicit <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">createServerOnlyFn</code>{' '}
              boundaries, typed RPC server functions, and per-route SSR modes—running on
              Bun in development and targeting Netlify in production without changing the
              application model.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-700">
            <p className="font-semibold text-slate-900">Server Runtime</p>
            <dl className="mt-2 space-y-1">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Engine</dt>
                <dd>{overview.runtime.runtime}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Region</dt>
                <dd>{overview.runtime.region}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Req ID</dt>
                <dd>{overview.runtime.requestId}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Total Releases" value={String(overview.metrics.total)} />
          <MetricCard
            label="In Production"
            value={String(overview.metrics.inProduction)}
          />
          <MetricCard
            label="In Staging"
            value={String(overview.metrics.inStaging)}
          />
          <MetricCard
            label="Avg p95 Latency"
            value={`${overview.metrics.avgP95Ms} ms`}
          />
        </div>
      </section>

      <section aria-labelledby="ssr-matrix-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="ssr-matrix-heading" className="text-lg font-semibold text-slate-900">
            Per-Route SSR Strategy
          </h2>
          <span className="text-xs text-slate-500">
            Choose the rendering boundary per route without rewriting data loaders
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <RouteModeCard
            mode="ssr: true"
            routeLabel="/ & /releases"
            title="Full-Document SSR + Streaming"
            description="SEO-critical catalog and detail routes render complete HTML on the server and stream deferred panels with Suspense + Await."
            to="/releases"
            linkLabel="Open Releases"
          />
          <RouteModeCard
            mode="ssr: 'data-only'"
            routeLabel="/telemetry"
            title="Server Data, Client-Only Canvas"
            description="Loader executes securely on the server and serializes metrics, while the HiDPI canvas chart mounts exclusively in the browser."
            to="/telemetry"
            linkLabel="Open Telemetry"
          />
          <RouteModeCard
            mode="ssr: false"
            routeLabel="/workbench"
            title="Client-Only SPA Route"
            description="Browser-local scratchpad using localStorage skips SSR entirely while still calling typed POST server functions on demand."
            to="/workbench"
            linkLabel="Open Workbench"
          />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="streamed-activity-heading"
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="streamed-activity-heading"
                className="text-lg font-semibold text-slate-900"
              >
                Streamed Activity Feed
              </h2>
              <p className="text-xs text-slate-500">
                Loaded via <code className="font-mono">defer(getStreamedActivityFn())</code> so
                initial HTML flushes immediately.
              </p>
            </div>
            <Link
              to="/releases"
              search={{ q: '', status: 'all', env: 'all', sort: 'newest', page: 1 }}
              className="text-sm font-medium text-teal-700 hover:text-teal-900"
            >
              All releases →
            </Link>
          </div>

          <Suspense
            fallback={
              <div
                role="status"
                aria-live="polite"
                className="space-y-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600"
              >
                <p className="font-medium text-slate-800">
                  Streaming server activity chunks…
                </p>
                <div className="h-10 animate-pulse rounded-lg bg-slate-200/70" />
                <div className="h-10 animate-pulse rounded-lg bg-slate-200/70" />
                <div className="h-10 animate-pulse rounded-lg bg-slate-200/70" />
              </div>
            }
          >
            <Await promise={activityStream}>
              {(payload) => (
                <div className="space-y-3">
                  <ul className="divide-y divide-slate-100">
                    {payload.events.map((event) => (
                      <li
                        key={event.id}
                        className="flex flex-wrap items-start justify-between gap-2 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <Link
                              to="/releases/$releaseId"
                              params={{ releaseId: event.releaseId }}
                              className="font-mono text-xs font-semibold text-teal-700 hover:underline"
                            >
                              {event.version}
                            </Link>
                            <span className="text-xs text-slate-500">
                              by {event.actor}
                            </span>
                          </div>
                          <p className="text-sm text-slate-800">{event.action}</p>
                        </div>
                        <time
                          dateTime={event.timestamp}
                          className="font-mono text-xs text-slate-500"
                        >
                          {event.timestamp.slice(0, 16).replace('T', ' ')} UTC
                        </time>
                      </li>
                    ))}
                  </ul>
                  <p className="border-t border-slate-100 pt-3 font-mono text-xs text-slate-500">
                    Stream resolved at {payload.streamedAt}
                  </p>
                </div>
              )}
            </Await>
          </Suspense>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Latest Releases (SSR Critical Data)
            </h3>
            <ul className="mt-3 space-y-2">
              {overview.featuredReleases.map((release) => (
                <li
                  key={release.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2"
                >
                  <div className="min-w-0">
                    <Link
                      to="/releases/$releaseId"
                      params={{ releaseId: release.id }}
                      className="font-medium text-slate-900 hover:text-teal-700 hover:underline"
                    >
                      <span className="mr-2 font-mono text-xs text-teal-700">
                        {release.version}
                      </span>
                      {release.title}
                    </Link>
                  </div>
                  <div className="flex items-center gap-2">
                    <EnvBadge environment={release.environment} />
                    <StatusBadge status={release.status} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby={formHeadingId}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <h2 id={formHeadingId} className="text-lg font-semibold text-slate-900">
            Log New Release
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Submits via typed <code className="font-mono">createReleaseFn</code> (POST)
            validated with Zod on both client and server.
          </p>

          <form
            method="POST"
            aria-labelledby={formHeadingId}
            onSubmit={handleCreateRelease}
            noValidate
            className="mt-5 space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="rel-version"
                  className="text-sm font-medium text-slate-800"
                >
                  Version <span aria-hidden="true">*</span>
                </label>
                <input
                  id="rel-version"
                  name="version"
                  type="text"
                  required
                  value={version}
                  onChange={(e) => {
                    setVersion(e.target.value)
                    setFieldErrors((prev) => ({ ...prev, version: '' }))
                  }}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(fieldErrors.version)}
                  aria-describedby={fieldErrors.version ? 'rel-version-err' : 'rel-version-hint'}
                  className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
                {fieldErrors.version ? (
                  <p id="rel-version-err" className="text-xs text-rose-700">
                    {fieldErrors.version}
                  </p>
                ) : (
                  <p id="rel-version-hint" className="text-xs text-slate-500">
                    Semver e.g. v2.5.0
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="rel-owner"
                  className="text-sm font-medium text-slate-800"
                >
                  Owner <span aria-hidden="true">*</span>
                </label>
                <input
                  id="rel-owner"
                  name="owner"
                  type="text"
                  required
                  value={owner}
                  onChange={(e) => {
                    setOwner(e.target.value)
                    setFieldErrors((prev) => ({ ...prev, owner: '' }))
                  }}
                  aria-invalid={Boolean(fieldErrors.owner)}
                  aria-describedby={fieldErrors.owner ? 'rel-owner-err' : undefined}
                  className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
                {fieldErrors.owner && (
                  <p id="rel-owner-err" className="text-xs text-rose-700">
                    {fieldErrors.owner}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="rel-title"
                className="text-sm font-medium text-slate-800"
              >
                Release Title <span aria-hidden="true">*</span>
              </label>
              <input
                id="rel-title"
                name="title"
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  setFieldErrors((prev) => ({ ...prev, title: '' }))
                }}
                placeholder="Edge middleware response streaming"
                aria-invalid={Boolean(fieldErrors.title)}
                aria-describedby={fieldErrors.title ? 'rel-title-err' : undefined}
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
              {fieldErrors.title && (
                <p id="rel-title-err" className="text-xs text-rose-700">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-slate-800">
                Target Environment
              </legend>
              <div className="flex flex-wrap gap-3">
                {RELEASE_ENVIRONMENTS.map((envOption) => (
                  <label
                    key={envOption}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm text-slate-800 has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50 has-[:checked]:text-teal-900"
                  >
                    <input
                      type="radio"
                      name="environment"
                      value={envOption}
                      checked={environment === envOption}
                      onChange={() => setEnvironment(envOption)}
                      className="accent-teal-700"
                    />
                    <span className="capitalize">{envOption}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="rel-summary"
                className="text-sm font-medium text-slate-800"
              >
                Summary <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="rel-summary"
                name="summary"
                rows={3}
                required
                value={summary}
                onChange={(e) => {
                  setSummary(e.target.value)
                  setFieldErrors((prev) => ({ ...prev, summary: '' }))
                }}
                placeholder="Describe the changes and verification scope..."
                aria-invalid={Boolean(fieldErrors.summary)}
                aria-describedby={fieldErrors.summary ? 'rel-summary-err' : undefined}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
              {fieldErrors.summary && (
                <p id="rel-summary-err" className="text-xs text-rose-700">
                  {fieldErrors.summary}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
            >
              {submitting ? 'Creating release…' : 'Create release'}
            </button>

            <div role="status" aria-live="polite" className="min-h-5 text-xs text-teal-800">
              {statusMessage}
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 font-mono text-2xl font-semibold text-slate-900">
        {value}
      </p>
    </div>
  )
}

function RouteModeCard({
  mode,
  routeLabel,
  title,
  description,
  to,
  linkLabel,
}: {
  mode: 'ssr: true' | "ssr: 'data-only'" | 'ssr: false'
  routeLabel: string
  title: string
  description: string
  to: '/releases' | '/telemetry' | '/workbench'
  linkLabel: string
}) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <SsrModeBadge mode={mode} />
          <span className="font-mono text-xs text-slate-500">{routeLabel}</span>
        </div>
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-600">{description}</p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100">
        {to === '/releases' ? (
          <Link
            to="/releases"
            search={{ q: '', status: 'all', env: 'all', sort: 'newest', page: 1 }}
            className="text-sm font-medium text-teal-700 hover:text-teal-900"
          >
            {linkLabel} →
          </Link>
        ) : (
          <Link
            to={to}
            className="text-sm font-medium text-teal-700 hover:text-teal-900"
          >
            {linkLabel} →
          </Link>
        )}
      </div>
    </article>
  )
}
