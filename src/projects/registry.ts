import type { ComponentType, ReactNode } from 'react'
import {
  CATEGORY_META,
  PROJECT_CATEGORIES,
  resolveCatalogSearch,
  type CatalogSearch,
  type ProjectCategory,
  type ProjectManifest,
  type ProjectPreset,
} from '~/platform/types'
import { courtyardTowerMeta } from '~/projects/courtyard-tower/meta'
import { flowFieldAtelierMeta } from '~/projects/flow-field-atelier/meta'
import { modernPavilionMeta } from '~/projects/modern-pavilion/meta'
import { orbitalRunnerMeta } from '~/projects/orbital-runner/meta'
import { rumah1001Meta } from '~/projects/rumah-1001/meta'
import { springHarmonicLabMeta } from '~/projects/spring-harmonic-lab/meta'

/**
 * Props injected by the Playground Manager route (`/projects/$slug`) into every
 * project entry component.
 */
export interface PlaygroundProjectProps {
  /** Serializable project manifest. */
  manifest: ProjectManifest
  /** Floating top-left viewport header injected by the stage route. */
  stageHeader?: ReactNode
  /** Server-loaded presets for this project (empty array if none). */
  presets: ProjectPreset[]
  /** Callback to persist a new preset via the typed server function. */
  onSavePreset: (input: {
    name: string
    author: string
    params: Record<string, string | number | boolean>
  }) => Promise<void>
}

/**
 * Ordered list of all registered playground project manifests.
 *
 * Adding a new project:
 * 1. Create `src/projects/<slug>/meta.ts` and `src/projects/<slug>/index.tsx`.
 * 2. Append its manifest here.
 * 3. Add its lazy dynamic import entry to {@link PROJECT_LOADERS}.
 */
export const PROJECT_MANIFESTS: readonly ProjectManifest[] = [
  rumah1001Meta,
  modernPavilionMeta,
  courtyardTowerMeta,
  orbitalRunnerMeta,
  flowFieldAtelierMeta,
  springHarmonicLabMeta,
]

/**
 * Code-split dynamic loaders keyed by project slug.
 * Keeping imports lazy guarantees that heavy engines (e.g. Three.js) are only
 * fetched when a user actually opens a 3D project.
 */
export const PROJECT_LOADERS: Record<
  string,
  () => Promise<{ default: ComponentType<PlaygroundProjectProps> }>
> = {
  'rumah-1001': () => import('~/projects/rumah-1001'),
  'modern-pavilion': () => import('~/projects/modern-pavilion'),
  'courtyard-tower': () => import('~/projects/courtyard-tower'),
  'orbital-runner': () => import('~/projects/orbital-runner'),
  'flow-field-atelier': () => import('~/projects/flow-field-atelier'),
  'spring-harmonic-lab': () => import('~/projects/spring-harmonic-lab'),
}

/**
 * Looks up a single project manifest by its URL slug.
 */
export function getProjectManifestBySlug(
  slug: string,
): ProjectManifest | undefined {
  return PROJECT_MANIFESTS.find((project) => project.slug === slug)
}

/**
 * Filters and sorts registered playground projects according to validated URL search parameters.
 */
export function filterProjectManifests(
  rawSearch: CatalogSearch,
): ProjectManifest[] {
  const search = resolveCatalogSearch(rawSearch)
  const q = search.q.trim().toLowerCase()

  const filtered = PROJECT_MANIFESTS.filter((project) => {
    if (search.category !== 'all' && project.category !== search.category) {
      return false
    }
    if (search.engine !== 'all' && project.engine !== search.engine) {
      return false
    }
    if (!q) return true

    return (
      project.title.toLowerCase().includes(q) ||
      project.summary.toLowerCase().includes(q) ||
      project.slug.toLowerCase().includes(q) ||
      project.tags.some((tag) => tag.toLowerCase().includes(q)) ||
      project.uses.some((item) => item.toLowerCase().includes(q))
    )
  })

  return [...filtered].sort((a, b) => {
    switch (search.sort) {
      case 'title':
        return a.title.localeCompare(b.title)
      case 'newest':
        return b.createdAt.localeCompare(a.createdAt)
      case 'featured':
      default: {
        const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured))
        if (featDiff !== 0) return featDiff
        return b.createdAt.localeCompare(a.createdAt)
      }
    }
  })
}

/**
 * Computes per-category project counts and display metadata for catalog tabs.
 */
export function getCategorySummaries(): Array<{
  category: ProjectCategory
  label: string
  shortDescription: string
  symbol: string
  count: number
}> {
  return PROJECT_CATEGORIES.map((category) => ({
    category,
    label: CATEGORY_META[category].label,
    shortDescription: CATEGORY_META[category].shortDescription,
    symbol: CATEGORY_META[category].symbol,
    count: PROJECT_MANIFESTS.filter((p) => p.category === category).length,
  }))
}

/**
 * Collects all public cross-project reusable exports declared across registered projects.
 */
export function getAllProjectReusableExports() {
  return PROJECT_MANIFESTS.flatMap((project) =>
    (project.reusableExports ?? []).map((exp) => ({
      ...exp,
      ownerSlug: project.slug,
      ownerTitle: project.title,
      category: project.category,
    })),
  )
}
