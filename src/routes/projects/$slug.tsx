import {
  Link,
  createFileRoute,
  notFound,
  useRouter,
} from '@tanstack/react-router'
import { Suspense, lazy, useMemo } from 'react'
import { CategoryBadge } from '~/kits/ui'
import {
  getProjectStageDataFn,
  saveProjectPresetFn,
} from '~/platform/server/playground.functions'
import { PROJECT_LOADERS } from '~/projects/registry'

/**
 * Full-bleed Interactive Project Viewer (`/projects/$slug`).
 *
 * Uses `ssr: 'data-only'` so project metadata, presets, and SEO `<head>` load
 * on the server while the 3D WebGL or 2D Canvas viewport mounts cleanly on the
 * client across the full available screen area.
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
          : 'PlayWithRio',
      },
      {
        name: 'description',
        content:
          loaderData?.manifest?.summary ??
          'Interactive creative experience in PlayWithRio.',
      },
    ],
  }),
  component: ProjectStageRoute,
  notFoundComponent: ProjectNotFound,
})

function ProjectNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          404
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">
          Project not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The interactive playground project you requested does not exist.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            to="/"
            search={{}}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            Back to Explore
          </Link>
        </div>
      </section>
    </div>
  )
}

function ProjectStageRoute() {
  const { manifest, presets, neighbors } = Route.useLoaderData()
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

  const stageHeader = (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-slate-950/75 px-3 py-2 text-white shadow-sm backdrop-blur-md">
      <Link
        to="/"
        search={{}}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
      >
        <span aria-hidden="true">←</span>
        <span>Explore</span>
      </Link>

      <span aria-hidden="true" className="h-4 w-px bg-white/15" />

      <h1 className="text-sm font-semibold tracking-tight text-white">
        {manifest.title}
      </h1>

      <span className="hidden sm:inline-flex">
        <CategoryBadge category={manifest.category} />
      </span>

      {(neighbors.prev || neighbors.next) && (
        <>
          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-white/15 md:inline-block"
          />
          <nav
            aria-label="Adjacent projects"
            className="hidden items-center gap-1 md:flex"
          >
            {neighbors.prev && (
              <Link
                to="/projects/$slug"
                params={{ slug: neighbors.prev.slug }}
                title={`Previous: ${neighbors.prev.title}`}
                aria-label={`Previous project: ${neighbors.prev.title}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                ←
              </Link>
            )}
            {neighbors.next && (
              <Link
                to="/projects/$slug"
                params={{ slug: neighbors.next.slug }}
                title={`Next: ${neighbors.next.title}`}
                aria-label={`Next project: ${neighbors.next.title}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                →
              </Link>
            )}
          </nav>
        </>
      )}
    </div>
  )

  if (!LazyProject) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-rose-800">
        Unable to load this interactive experience.
      </div>
    )
  }

  return (
    <Suspense
      fallback={
        <div
          role="status"
          aria-live="polite"
          className="flex h-[calc(100dvh-3.75rem)] w-full items-center justify-center bg-slate-950 text-sm text-slate-300"
        >
          Loading {manifest.title}…
        </div>
      }
    >
      <LazyProject
        manifest={manifest}
        stageHeader={stageHeader}
        presets={presets}
        onSavePreset={handleSavePreset}
      />
    </Suspense>
  )
}
