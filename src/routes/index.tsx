import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { CategoryBadge } from '~/kits/ui'
import { getPlaygroundCatalogFn } from '~/platform/server/playground.functions'
import {
  CATALOG_SORT_OPTIONS,
  catalogSearchSchema,
  resolveCatalogSearch,
  type CatalogSort,
  type ProjectCategory,
  type ProjectManifest,
  type ResolvedCatalogSearch,
} from '~/platform/types'

const ACCENT_SURFACE: Record<ProjectManifest['accent'], string> = {
  amber: 'from-amber-950 via-stone-900 to-amber-900/90',
  teal: 'from-slate-950 via-teal-950 to-cyan-900/90',
  indigo: 'from-slate-950 via-indigo-950 to-sky-900/90',
  rose: 'from-stone-950 via-rose-950 to-orange-950/90',
  emerald: 'from-slate-950 via-emerald-950 to-teal-900/90',
}

/**
 * Homepage Creative Playground Gallery (`/`).
 *
 * Clean, visual viewer focused strictly on exploring interactive 3D,
 * Architecture, Games, 2D Design, and Animation projects without developer
 * or framework clutter.
 */
export const Route = createFileRoute('/')({
  ssr: true,
  validateSearch: catalogSearchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    return await getPlaygroundCatalogFn({ data: deps })
  },
  component: PlaygroundHomePage,
})

function PlaygroundHomePage() {
  const rawSearch = Route.useSearch()
  const search = resolveCatalogSearch(rawSearch)
  const catalog = Route.useLoaderData()
  const navigate = useNavigate({ from: Route.fullPath })

  const [queryInput, setQueryInput] = useState(search.q)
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
        engine: 'all',
        sort: sortInput,
      }),
    })
  }

  function handleResetFilters() {
    setQueryInput('')
    setSortInput('featured')
    void navigate({ search: {} })
  }

  return (
    <div className="space-y-8">
      {/* Clean creative showcase hero */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Interactive Playground
          </h1>
          <p className="text-base text-slate-600">
            Explore interactive 3D architecture studies, mini-games, generative 2D
            compositions, and motion experiments right in your browser.
          </p>
        </div>

        {/* Category Filter Tabs + Search Row */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Project categories">
            <ul className="flex flex-wrap gap-2">
              <li>
                <Link
                  to="/"
                  search={buildCleanSearch({ ...search, category: 'all' })}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                    search.category === 'all'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                  aria-current={search.category === 'all' ? 'true' : undefined}
                >
                  <span>All</span>
                  <span className="text-xs opacity-75">
                    {catalog.totalProjects}
                  </span>
                </Link>
              </li>
              {catalog.categories
                .filter((cat) => cat.count > 0)
                .map((cat) => {
                  const active = search.category === cat.category
                  return (
                    <li key={cat.category}>
                      <Link
                        to="/"
                        search={buildCleanSearch({
                          ...search,
                          category: cat.category,
                        })}
                        className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                        aria-current={active ? 'true' : undefined}
                      >
                        <span aria-hidden="true">{cat.symbol}</span>
                        <span>{cat.label}</span>
                        <span className="text-xs opacity-75">{cat.count}</span>
                      </Link>
                    </li>
                  )
                })}
            </ul>
          </nav>

          <search className="w-full lg:w-auto">
            <form
              action="/"
              method="GET"
              onSubmit={handleFilterSubmit}
              className="flex flex-wrap items-center gap-2"
            >
              <label htmlFor="catalog-q" className="sr-only">
                Search projects
              </label>
              <input
                id="catalog-q"
                name="q"
                type="search"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search scenes, games, art…"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="search"
                className="min-h-10 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 sm:w-64 lg:flex-initial"
              />

              <label htmlFor="catalog-sort" className="sr-only">
                Sort projects
              </label>
              <select
                id="catalog-sort"
                name="sort"
                value={sortInput}
                onChange={(e) => setSortInput(e.target.value as CatalogSort)}
                className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 capitalize"
              >
                {CATALOG_SORT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="min-h-10 rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800"
              >
                Search
              </button>

              {(search.q ||
                search.category !== 'all' ||
                search.engine !== 'all' ||
                search.sort !== 'featured') && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Clear
                </button>
              )}
            </form>
          </search>
        </div>
      </section>

      {/* Visual Project Gallery Grid */}
      <section aria-label="Interactive showcase">
        {catalog.projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
            <p className="text-base font-semibold text-slate-900">
              No projects match your search
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Try a different keyword or browse all categories.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 min-h-10 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Show all projects
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {catalog.projects.map((project) => (
              <ProjectGalleryCard key={project.slug} project={project} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function ProjectGalleryCard({ project }: { project: ProjectManifest }) {
  return (
    <Link
      to="/projects/$slug"
      params={{ slug: project.slug }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
    >
      {/* Visual cover preview */}
      <div
        className={`relative h-48 overflow-hidden bg-gradient-to-br p-5 ${ACCENT_SURFACE[project.accent]}`}
      >
        <CategoryPreviewArt category={project.category} slug={project.slug} />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <CategoryBadge category={project.category} />
          <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur">
            Interactive
          </span>
        </div>
      </div>

      {/* Clean human-readable card body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 transition group-hover:text-teal-700">
            {project.title}
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            {project.summary}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-sm font-medium text-teal-700">
          <span>Launch experience</span>
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </div>
      </div>
    </Link>
  )
}

/**
 * Lightweight decorative geometric cover illustration per project category.
 */
function CategoryPreviewArt({
  category,
  slug,
}: {
  category: ProjectCategory
  slug: string
}) {
  if (category === 'architecture' && slug === 'rumah-1001') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 320 180"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-40 transition duration-300 group-hover:scale-105 group-hover:opacity-55"
      >
        <g stroke="#5eead4" strokeWidth="1.25" fill="none">
          {/* Solar roof */}
          <polygon points="82,42 238,42 224,26 96,26" fill="rgba(56,189,248,0.22)" />
          {/* 3-story tropical tiers */}
          <rect x="74" y="42" width="172" height="32" />
          <rect x="64" y="74" width="192" height="36" />
          <rect x="64" y="110" width="192" height="38" />
          {/* Detached perimeter fence */}
          <line x1="26" y1="148" x2="294" y2="148" stroke="#a7f3d0" />
          <line x1="34" y1="126" x2="34" y2="148" stroke="#a7f3d0" />
          <line x1="286" y1="126" x2="286" y2="148" stroke="#a7f3d0" />
        </g>
      </svg>
    )
  }

  if (category === 'architecture' && slug === 'courtyard-tower') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 320 180"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35 transition duration-300 group-hover:scale-105 group-hover:opacity-50"
      >
        <g stroke="#5eead4" strokeWidth="1.25" fill="none">
          <polygon points="160,26 226,56 160,86 94,56" />
          <polygon points="160,54 232,84 160,114 88,84" />
          <polygon points="160,82 238,112 160,142 82,112" />
          <polygon points="160,110 244,140 160,170 76,140" />
        </g>
      </svg>
    )
  }

  if (category === 'architecture') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 320 180"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35 transition duration-300 group-hover:scale-105 group-hover:opacity-50"
      >
        <g stroke="#fcd34d" strokeWidth="1.25" fill="none">
          <rect x="44" y="64" width="232" height="14" />
          <rect x="64" y="78" width="160" height="62" />
          <line x1="104" y1="78" x2="104" y2="140" />
          <line x1="144" y1="78" x2="144" y2="140" />
          <line x1="184" y1="78" x2="184" y2="140" />
          <rect x="34" y="140" width="252" height="12" />
        </g>
      </svg>
    )
  }

  if (category === 'game') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 320 180"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-40 transition duration-300 group-hover:scale-105 group-hover:opacity-55"
      >
        <g stroke="#38bdf8" strokeWidth="1.2" fill="none">
          <line x1="160" y1="24" x2="40" y2="180" />
          <line x1="160" y1="24" x2="120" y2="180" />
          <line x1="160" y1="24" x2="200" y2="180" />
          <line x1="160" y1="24" x2="280" y2="180" />
          <polygon points="160,118 176,148 144,148" fill="rgba(45,212,191,0.35)" />
        </g>
      </svg>
    )
  }

  if (category === '2d-design') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 320 180"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-40 transition duration-300 group-hover:scale-105 group-hover:opacity-55"
      >
        <g stroke="#fb7185" strokeWidth="1.25" fill="none">
          <path d="M-10,120 C70,40 150,170 330,60" />
          <path d="M-10,140 C80,60 160,180 330,85" stroke="#fdba74" />
          <path d="M-10,95 C60,25 140,145 330,38" stroke="#fda4af" />
        </g>
      </svg>
    )
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 180"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-40 transition duration-300 group-hover:scale-105 group-hover:opacity-55"
    >
      <g stroke="#34d399" strokeWidth="1.4" fill="none">
        <path d="M24,105 Q64,35 104,105 T184,105 T264,105 T304,105" />
        <circle cx="64" cy="70" r="4" fill="#5eead4" />
        <circle cx="144" cy="140" r="4" fill="#5eead4" />
        <circle cx="224" cy="70" r="4" fill="#5eead4" />
      </g>
    </svg>
  )
}
