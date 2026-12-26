import {
  Await,
  Link,
  createFileRoute,
  defer,
  useNavigate,
} from '@tanstack/react-router'
import { Suspense, useState, type FormEvent } from 'react'
import {
  CategoryBadge,
  EngineBadge,
  ProjectStatusBadge,
  SsrModeBadge,
} from '~/kits/ui'
import {
  getPlaygroundCatalogFn,
  getPlaygroundInsightsFn,
} from '~/platform/server/playground.functions'
import {
  CATALOG_SORT_OPTIONS,
  PROJECT_ENGINES,
  catalogSearchSchema,
  resolveCatalogSearch,
  type CatalogSort,
  type ProjectManifest,
  type ResolvedCatalogSearch,
} from '~/platform/types'

const ACCENT_BANNERS: Record<ProjectManifest['accent'], string> = {
  amber: 'from-amber-100 via-orange-50 to-white border-amber-200/70',
  teal: 'from-teal-100 via-cyan-50 to-white border-teal-200/70',
  indigo: 'from-indigo-100 via-sky-50 to-white border-indigo-200/70',
  rose: 'from-rose-100 via-pink-50 to-white border-rose-200/70',
  emerald: 'from-emerald-100 via-teal-50 to-white border-emerald-200/70',
}

/**
 * Homepage Playground Manager (`/`).
 *
 * Uses `ssr: true` for instant full-document SSR & SEO, Zod-validated search
 * params for categorization/search/engine filters, and `defer()` streaming for
 * non-critical server insights.
 */
export const Route = createFileRoute('/')({
  ssr: true,
  validateSearch: catalogSearchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const catalog = await getPlaygroundCatalogFn({ data: deps })
    return {
      catalog,
      // Deferred promise streams out-of-order after the initial SSR HTML flush
      insightsStream: defer(getPlaygroundInsightsFn()),
    }
  },
  component: PlaygroundHomePage,
})

function PlaygroundHomePage() {
  const rawSearch = Route.useSearch()
  const search = resolveCatalogSearch(rawSearch)
  const { catalog, insightsStream } = Route.useLoaderData()
  const navigate = useNavigate({ from: Route.fullPath })

  const [queryInput, setQueryInput] = useState(search.q)
  const [engineInput, setEngineInput] = useState<ResolvedCatalogSearch['engine']>(
    search.engine,
  )
  const [sortInput, setSortInput] = useState<CatalogSort>(search.sort)

  function buildCleanSearch(next: ResolvedCatalogSearch) {
    return {
      q: next.q.trim() || undefined,
      category: next.category === 'all' ? undefined : next.category,
      engine: next.engine === 'all' ? undefined : next.engine,
      sort: next.sort === 'featured' ? undefined : next.sort,
    }
  }

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void navigate({
      search: buildCleanSearch({
        q: queryInput,
        category: search.category,
        engine: engineInput,
        sort: sortInput,
      }),
    })
  }

  function handleResetFilters() {
    setQueryInput('')
    setEngineInput('all')
    setSortInput('featured')
    void navigate({ search: {} })
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <SsrModeBadge mode="ssr: true" />
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-600">
                TanStack Start · Project Manager
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Creative 3D, Architecture, Game &amp; 2D Playground
            </h1>
            <p className="text-sm text-slate-600 sm:text-base">
              A modular playground built for long-term experimentation. Every project
              lives in its own self-contained folder, loads lazily on demand, shares
              reusable Three.js, Canvas 2D, and UI kits, and supports explicit
              cross-project reuse plus future backend and authentication adapters.
            </p>
          </div>

          <div className="min-w-60 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-700">
            <p className="font-semibold text-slate-900">Runtime &amp; Platform</p>
            <dl className="mt-2 space-y-1">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Runtime</dt>
                <dd>{catalog.runtime.runtime}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Projects</dt>
                <dd>{catalog.totalProjects} registered</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Session</dt>
                <dd>
                  {catalog.session.authenticated && catalog.session.user
                    ? catalog.session.user.name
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

        {/* Category Navigation Pills */}
        <nav aria-label="Project categories" className="mt-6">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link
                to="/"
                search={buildCleanSearch({ ...search, category: 'all' })}
                className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  search.category === 'all'
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
                aria-current={search.category === 'all' ? 'true' : undefined}
              >
                <span>All Projects</span>
                <span className="font-mono text-xs opacity-80">
                  {catalog.totalProjects}
                </span>
              </Link>
            </li>
            {catalog.categories.map((cat) => {
              const active = search.category === cat.category
              return (
                <li key={cat.category}>
                  <Link
                    to="/"
                    search={buildCleanSearch({ ...search, category: cat.category })}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                      active
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                    aria-current={active ? 'true' : undefined}
                  >
                    <span aria-hidden="true">{cat.symbol}</span>
                    <span>{cat.label}</span>
                    <span className="font-mono text-xs opacity-80">{cat.count}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </section>

      {/* Validated Search & Engine Filter Bar */}
      <search className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <form
          action="/"
          method="GET"
          onSubmit={handleFilterSubmit}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6"
        >
          <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-3">
            <label
              htmlFor="catalog-q"
              className="text-xs font-medium uppercase tracking-wide text-slate-600"
            >
              Search Playground
            </label>
            <input
              id="catalog-q"
              name="q"
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search architecture, house, game, shader, canvas, kit…"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="search"
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="catalog-engine"
              className="text-xs font-medium uppercase tracking-wide text-slate-600"
            >
              Engine
            </label>
            <select
              id="catalog-engine"
              name="engine"
              value={engineInput}
              onChange={(e) =>
                setEngineInput(e.target.value as ResolvedCatalogSearch['engine'])
              }
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="all">All engines</option>
              {PROJECT_ENGINES.map((engine) => (
                <option key={engine} value={engine}>
                  {engine}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="catalog-sort"
              className="text-xs font-medium uppercase tracking-wide text-slate-600"
            >
              Sort
            </label>
            <select
              id="catalog-sort"
              name="sort"
              value={sortInput}
              onChange={(e) => setSortInput(e.target.value as CatalogSort)}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {CATALOG_SORT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="min-h-11 flex-1 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Filter
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </form>
      </search>

      {/* Project Grid */}
      <section aria-label="Playground projects" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <p>
            Showing <strong>{catalog.projects.length}</strong> of{' '}
            <strong>{catalog.totalProjects}</strong> projects
          </p>
          <Link
            to="/kits"
            className="font-medium text-teal-700 hover:text-teal-900"
          >
            Inspect shared kits &amp; cross-project exports →
          </Link>
        </div>

        {catalog.projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-semibold text-slate-900">
              No projects match the selected filters
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Reset the category or search query, or add a new project under{' '}
              <code className="font-mono text-xs">src/projects/&lt;slug&gt;/</code>.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 min-h-10 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Show all projects
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {catalog.projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function ProjectCard({ project }: { project: ProjectManifest }) {
  const hasExports = Boolean(project.reusableExports?.length)

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-slate-300 hover:shadow-sm">
      <div
        className={`border-b bg-gradient-to-br p-5 ${ACCENT_BANNERS[project.accent]}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CategoryBadge category={project.category} />
          <EngineBadge engine={project.engine} />
        </div>
        <h2 className="mt-3 text-lg font-semibold tracking-tight text-slate-900">
          <Link
            to="/projects/$slug"
            params={{ slug: project.slug }}
            className="hover:text-teal-800 hover:underline"
          >
            {project.title}
          </Link>
        </h2>
        <p className="mt-1 font-mono text-[11px] text-slate-600">
          src/projects/{project.slug}/
        </p>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          <p className="text-sm text-slate-600">{project.summary}</p>

          <ul className="flex flex-wrap gap-1.5" aria-label="Project tags">
            {project.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700"
              >
                #{tag}
              </li>
            ))}
          </ul>

          {hasExports && (
            <p className="rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-1.5 text-xs text-teal-900">
              Exports{' '}
              <strong>{project.reusableExports?.length} reusable primitives</strong>{' '}
              via <code className="font-mono">exports.ts</code>
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <ProjectStatusBadge status={project.status} />
          <Link
            to="/projects/$slug"
            params={{ slug: project.slug }}
            className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-900"
          >
            <span>Open stage</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  )
}
