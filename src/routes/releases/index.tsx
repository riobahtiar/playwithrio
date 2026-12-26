import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { EnvBadge, SsrModeBadge, StatusBadge } from '~/components/StatusBadge'
import {
  RELEASE_ENVIRONMENTS,
  RELEASE_SORT_OPTIONS,
  RELEASE_STATUSES,
  releasesSearchSchema,
  type ReleaseSort,
  type ReleasesSearch,
} from '~/lib/schemas'
import { listReleasesFn } from '~/server/releases.functions'

export const Route = createFileRoute('/releases/')({
  ssr: true,
  validateSearch: releasesSearchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    return await listReleasesFn({ data: deps })
  },
  head: () => ({
    meta: [
      { title: 'Releases — PlayWithRio' },
      {
        name: 'description',
        content:
          'Searchable, filterable release catalog backed by Zod-validated search params and typed TanStack Start server functions.',
      },
    ],
  }),
  component: ReleasesPage,
})

function ReleasesPage() {
  const search = Route.useSearch()
  const { items, pagination, runtime } = Route.useLoaderData()
  const navigate = useNavigate({ from: Route.fullPath })

  const [queryInput, setQueryInput] = useState(search.q)
  const [statusInput, setStatusInput] = useState<ReleasesSearch['status']>(
    search.status,
  )
  const [envInput, setEnvInput] = useState<ReleasesSearch['env']>(search.env)
  const [sortInput, setSortInput] = useState<ReleaseSort>(search.sort)

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void navigate({
      search: {
        q: queryInput.trim(),
        status: statusInput,
        env: envInput,
        sort: sortInput,
        page: 1,
      },
    })
  }

  function handleReset() {
    setQueryInput('')
    setStatusInput('all')
    setEnvInput('all')
    setSortInput('newest')
    void navigate({
      search: {
        q: '',
        status: 'all',
        env: 'all',
        sort: 'newest',
        page: 1,
      },
    })
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <SsrModeBadge mode="ssr: true" />
            <span className="font-mono text-xs text-slate-500">
              validateSearch (Zod) + loaderDeps
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Release Catalog
          </h1>
          <p className="text-sm text-slate-600">
            URL search parameters are parsed with Zod before the route loader runs on
            the server. Invalid query values safely fall back to typed defaults.
          </p>
        </div>

        <a
          href="/releases?status=invalid_value&page=-9&sort=unknown"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Test malformed URL recovery
        </a>
      </header>

      <search className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <form
          action="/releases"
          method="GET"
          onSubmit={handleFilterSubmit}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div className="flex flex-col gap-1 lg:col-span-2">
            <label
              htmlFor="filter-q"
              className="text-xs font-medium uppercase tracking-wide text-slate-600"
            >
              Search Query
            </label>
            <input
              id="filter-q"
              name="q"
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Version, title, owner…"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="search"
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="filter-status"
              className="text-xs font-medium uppercase tracking-wide text-slate-600"
            >
              Status
            </label>
            <select
              id="filter-status"
              name="status"
              value={statusInput}
              onChange={(e) =>
                setStatusInput(e.target.value as ReleasesSearch['status'])
              }
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="all">All statuses</option>
              {RELEASE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="filter-env"
              className="text-xs font-medium uppercase tracking-wide text-slate-600"
            >
              Environment
            </label>
            <select
              id="filter-env"
              name="env"
              value={envInput}
              onChange={(e) => setEnvInput(e.target.value as ReleasesSearch['env'])}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="all">All environments</option>
              {RELEASE_ENVIRONMENTS.map((env) => (
                <option key={env} value={env}>
                  {env}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="filter-sort"
              className="text-xs font-medium uppercase tracking-wide text-slate-600"
            >
              Sort By
            </label>
            <select
              id="filter-sort"
              name="sort"
              value={sortInput}
              onChange={(e) => setSortInput(e.target.value as ReleaseSort)}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {RELEASE_SORT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-5">
            <p className="font-mono text-xs text-slate-500">
              Active validated params: q=&quot;{search.q}&quot; · status={search.status}{' '}
              · env={search.env} · sort={search.sort} · page={search.page}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset
              </button>
              <button
                type="submit"
                className="min-h-11 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
              >
                Apply filters
              </button>
            </div>
          </div>
        </form>
      </search>

      <section aria-label="Release results" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <p>
            Showing <strong>{items.length}</strong> of{' '}
            <strong>{pagination.totalItems}</strong> releases (page {pagination.page}{' '}
            of {pagination.totalPages})
          </p>
          <p className="font-mono text-slate-500">
            Loaded on {runtime.runtime} · req {runtime.requestId}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-base font-medium text-slate-900">
              No releases match the current filters
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Try clearing your search query or selecting a broader environment.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((release) => (
              <li
                key={release.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to="/releases/$releaseId"
                        params={{ releaseId: release.id }}
                        className="font-mono text-sm font-semibold text-teal-700 hover:underline"
                      >
                        {release.version}
                      </Link>
                      <EnvBadge environment={release.environment} />
                      <StatusBadge status={release.status} />
                    </div>
                    <h2 className="text-base font-semibold text-slate-900">
                      <Link
                        to="/releases/$releaseId"
                        params={{ releaseId: release.id }}
                        className="hover:text-teal-800 hover:underline"
                      >
                        {release.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-slate-600">{release.summary}</p>
                  </div>

                  <dl className="grid grid-cols-2 gap-x-6 gap-y-1 rounded-lg bg-slate-50 px-3.5 py-2.5 font-mono text-xs">
                    <div>
                      <dt className="text-slate-500">p95</dt>
                      <dd className="font-semibold text-slate-900">
                        {release.p95LatencyMs}ms
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Error</dt>
                      <dd className="font-semibold text-slate-900">
                        {release.errorRatePct.toFixed(2)}%
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Owner</dt>
                      <dd className="text-slate-800">{release.owner}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">SHA</dt>
                      <dd className="text-slate-800">{release.commitSha}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            ))}
          </ul>
        )}

        {pagination.totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="flex items-center justify-between pt-2"
          >
            <Link
              to="/releases"
              search={{
                ...search,
                page: Math.max(1, pagination.page - 1),
              }}
              aria-disabled={pagination.page <= 1}
              className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
                pagination.page <= 1
                  ? 'pointer-events-none border-slate-200 bg-slate-100 text-slate-400'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              ← Previous
            </Link>
            <span className="font-mono text-xs text-slate-600">
              Page {pagination.page} / {pagination.totalPages}
            </span>
            <Link
              to="/releases"
              search={{
                ...search,
                page: Math.min(pagination.totalPages, pagination.page + 1),
              }}
              aria-disabled={pagination.page >= pagination.totalPages}
              className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
                pagination.page >= pagination.totalPages
                  ? 'pointer-events-none border-slate-200 bg-slate-100 text-slate-400'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Next →
            </Link>
          </nav>
        )}
      </section>
    </div>
  )
}
