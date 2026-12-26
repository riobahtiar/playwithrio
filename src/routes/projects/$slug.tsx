import {
  Link,
  createFileRoute,
  notFound,
  useRouter,
} from '@tanstack/react-router'
import { Suspense, lazy, useMemo } from 'react'
import {
  CategoryBadge,
  EngineBadge,
  ProjectStatusBadge,
  SsrModeBadge,
} from '~/kits/ui'
import {
  getProjectStageDataFn,
  saveProjectPresetFn,
} from '~/platform/server/playground.functions'
import { PROJECT_LOADERS } from '~/projects/registry'

/**
 * Interactive Project Stage (`/projects/$slug`).
 *
 * Uses `ssr: 'data-only'`:
 * - The route `loader` runs on the server (fetching the project manifest,
 *   server presets, adjacent links, and SEO metadata).
 * - The WebGL/Three.js or HiDPI Canvas 2D stage renders strictly on the client,
 *   avoiding SSR hydration mismatches while preserving fast server-fed data.
 */
export const Route = createFileRoute('/projects/$slug')({
  ssr: 'data-only',
  loader: async ({ params }) => {
    const data = await getProjectStageDataFn({ data: { slug: params.slug } })
    if (!data.manifest) {
      throw notFound()
    }
    return data
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.manifest
          ? `${loaderData.manifest.title} — PlayWithRio`
          : 'Playground Project — PlayWithRio',
      },
      {
        name: 'description',
        content:
          loaderData?.manifest?.summary ??
          'Interactive playground project managed by TanStack Start.',
      },
    ],
  }),
  component: ProjectStageRoute,
})

function ProjectStageRoute() {
  const { manifest, presets, neighbors, runtime } = Route.useLoaderData()
  const router = useRouter()

  if (!manifest) return null

  const LazyProject = useMemo(() => {
    const loader = PROJECT_LOADERS[manifest.slug]
    if (!loader) return null
    return lazy(loader)
  }, [manifest.slug])

  async function handleSavePreset(input: {
    name: string
    author: string
    params: Record<string, string | number | boolean>
  }) {
    if (!manifest) return
    await saveProjectPresetFn({
      data: {
        projectSlug: manifest.slug,
        name: input.name,
        author: input.author,
        params: input.params,
      },
    })
    await router.invalidate()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          search={{}}
          className="text-sm font-medium text-teal-700 hover:text-teal-900"
        >
          ← Back to Playground Catalog
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <SsrModeBadge mode="ssr: 'data-only'" />
          <span className="font-mono text-xs text-slate-500">
            Data loaded by {runtime.runtime} · req {runtime.requestId}
          </span>
        </div>
      </div>

      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryBadge category={manifest.category} />
              <EngineBadge engine={manifest.engine} />
              <ProjectStatusBadge status={manifest.status} />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {manifest.title}
            </h1>
            <p className="max-w-3xl text-sm text-slate-600">{manifest.summary}</p>
          </div>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-700">
            src/projects/{manifest.slug}/
          </span>
        </div>
      </header>

      {LazyProject ? (
        <Suspense
          fallback={
            <div
              role="status"
              aria-live="polite"
              className="flex h-[460px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-sm text-slate-600"
            >
              Loading interactive {manifest.engine} module…
            </div>
          }
        >
          <LazyProject
            manifest={manifest}
            presets={presets}
            onSavePreset={handleSavePreset}
          />
        </Suspense>
      ) : (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-sm text-rose-800">
          No lazy loader registered in <code>PROJECT_LOADERS</code> for{' '}
          <code>{manifest.slug}</code>.
        </div>
      )}

      {/* Architecture & Reuse Metadata Panel */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-slate-900">
            Shared Kits &amp; Cross-Project Dependencies
          </h2>
          <ul className="mt-3 space-y-2 font-mono text-xs text-slate-700">
            {manifest.uses.map((dep) => (
              <li
                key={dep}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
              >
                {dep}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-slate-900">
            Public Reusable Exports
          </h2>
          {manifest.reusableExports && manifest.reusableExports.length > 0 ? (
            <ul className="mt-3 space-y-2 text-xs text-slate-700">
              {manifest.reusableExports.map((exp) => (
                <li
                  key={exp.symbol}
                  className="rounded-lg border border-teal-200 bg-teal-50/50 px-3 py-2"
                >
                  <p className="font-mono font-semibold text-teal-900">
                    {exp.symbol}{' '}
                    <span className="font-normal text-slate-600">
                      from {exp.importPath}
                    </span>
                  </p>
                  <p className="mt-0.5 text-slate-600">{exp.description}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-slate-600">
              This project has no public cross-project exports yet. To share a
              building block with another project, add an{' '}
              <code className="font-mono">exports.ts</code> file or promote it to{' '}
              <code className="font-mono">src/kits/</code>.
            </p>
          )}
        </section>
      </div>

      {/* Prev / Next Project Navigation */}
      <nav
        aria-label="Adjacent projects"
        className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4"
      >
        {neighbors.prev ? (
          <Link
            to="/projects/$slug"
            params={{ slug: neighbors.prev.slug }}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            ← {neighbors.prev.title}
          </Link>
        ) : (
          <span />
        )}

        {neighbors.next && (
          <Link
            to="/projects/$slug"
            params={{ slug: neighbors.next.slug }}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            {neighbors.next.title} →
          </Link>
        )}
      </nav>
    </div>
  )
}
