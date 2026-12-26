import { z } from 'zod'

/**
 * Supported high-level playground project categories.
 * Add new categories here and register their display metadata in `CATEGORY_META`.
 */
export const PROJECT_CATEGORIES = [
  'architecture',
  '3d',
  'game',
  '2d-design',
  'animation',
] as const

export const projectCategorySchema = z.enum(PROJECT_CATEGORIES)
export type ProjectCategory = z.infer<typeof projectCategorySchema>

/**
 * Lifecycle maturity of a playground project.
 */
export const PROJECT_STATUSES = ['prototype', 'interactive', 'featured'] as const
export const projectStatusSchema = z.enum(PROJECT_STATUSES)
export type ProjectStatus = z.infer<typeof projectStatusSchema>

/**
 * Rendering engine or primary graphics technology used by a project.
 */
export const PROJECT_ENGINES = ['three.js', 'canvas-2d', 'svg', 'css'] as const
export const projectEngineSchema = z.enum(PROJECT_ENGINES)
export type ProjectEngine = z.infer<typeof projectEngineSchema>

/**
 * Per-route SSR mode descriptor for documentation and UI badges.
 */
export type RouteSsrMode = 'ssr: true' | "ssr: 'data-only'" | 'ssr: false'

/**
 * Sort orders supported on the homepage playground catalog.
 */
export const CATALOG_SORT_OPTIONS = ['featured', 'newest', 'title'] as const
export const catalogSortSchema = z.enum(CATALOG_SORT_OPTIONS)
export type CatalogSort = z.infer<typeof catalogSortSchema>

/**
 * Validated search parameters for the homepage playground manager (`/`).
 * Fields remain optional in the URL so `/` and `/?category=architecture` stay
 * clean without triggering redirects, while `.catch(undefined)` safely ignores
 * malformed query values during SSR.
 */
export const catalogSearchSchema = z.object({
  q: z.string().max(80).optional().catch(undefined),
  category: z.enum(['all', ...PROJECT_CATEGORIES]).optional().catch(undefined),
  engine: z.enum(['all', ...PROJECT_ENGINES]).optional().catch(undefined),
  sort: catalogSortSchema.optional().catch(undefined),
})

export type CatalogSearch = z.infer<typeof catalogSearchSchema>

/**
 * Normalized search values with concrete defaults applied.
 */
export interface ResolvedCatalogSearch {
  q: string
  category: 'all' | ProjectCategory
  engine: 'all' | ProjectEngine
  sort: CatalogSort
}

/**
 * Applies default values to optional validated {@link CatalogSearch} parameters.
 */
export function resolveCatalogSearch(
  search: CatalogSearch,
): ResolvedCatalogSearch {
  return {
    q: search.q ?? '',
    category: search.category ?? 'all',
    engine: search.engine ?? 'all',
    sort: search.sort ?? 'featured',
  }
}

/**
 * Metadata describing a reusable export exposed by a project's `exports.ts`.
 */
export interface ReusableExportDescriptor {
  /** Exported symbol name (e.g., `createGlassCurtainWall`). */
  symbol: string
  /** Import path relative to the `~/` alias. */
  importPath: string
  /** Short description of what the building block provides. */
  description: string
}

/**
 * Serializable manifest defining a playground project.
 * Kept strictly data-only so it can be loaded during SSR without pulling in WebGL/Canvas code.
 */
export interface ProjectManifest {
  /** Unique URL slug matching the folder name under `src/projects/<slug>/`. */
  slug: string
  /** Human-readable display title. */
  title: string
  /** Short one-to-two sentence summary displayed on cards and SEO metadata. */
  summary: string
  /** Primary playground category used for filtering and grouping. */
  category: ProjectCategory
  /** Primary graphics or animation engine. */
  engine: ProjectEngine
  /** Project maturity badge. */
  status: ProjectStatus
  /** Free-form topic tags for search and discovery. */
  tags: readonly string[]
  /** Whether this project should be highlighted at the top of the catalog. */
  featured?: boolean
  /** ISO date string (`YYYY-MM-DD`) when the project was created. */
  createdAt: string
  /** Accent gradient token used for visual card headers. */
  accent: 'teal' | 'amber' | 'indigo' | 'rose' | 'emerald'
  /** Shared kits (`src/kits/*`) or cross-project exports consumed by this project. */
  uses: readonly string[]
  /** Optional public building blocks exported via `src/projects/<slug>/exports.ts`. */
  reusableExports?: readonly ReusableExportDescriptor[]
  /** Future platform capability flags (ready for backend/auth integration). */
  capabilities?: {
    requiresBackend?: boolean
    requiresAuth?: boolean
    supportsPresets?: boolean
  }
}

/**
 * Saved user/server preset for a playground project (extensible for DB persistence).
 */
export interface ProjectPreset {
  id: string
  projectSlug: string
  name: string
  author: string
  params: Record<string, string | number | boolean>
  createdAt: string
}

export const savePresetInputSchema = z.object({
  projectSlug: z.string().trim().min(1).max(64),
  name: z.string().trim().min(2, 'Preset name must be at least 2 characters').max(60),
  author: z.string().trim().min(2, 'Author name is required').max(40),
  params: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
})

export type SavePresetInput = z.infer<typeof savePresetInputSchema>

export const serverPingInputSchema = z.object({
  message: z.string().trim().min(1, 'Enter a payload to sign').max(160),
})

/**
 * Neutral server runtime diagnostics (safe for client display; no secrets).
 */
export interface RuntimeSummary {
  runtime: string
  nodeVersion: string
  region: string
  serverTimestamp: string
  requestId: string
}

/**
 * Minimal authenticated user session shape for future auth providers.
 */
export interface AuthSession {
  authenticated: boolean
  user: {
    id: string
    name: string
    role: 'guest' | 'creator' | 'admin'
  } | null
}

/**
 * Display metadata for each playground category.
 */
export const CATEGORY_META: Record<
  ProjectCategory,
  { label: string; shortDescription: string; badgeClasses: string; symbol: string }
> = {
  architecture: {
    label: 'Architecture',
    shortDescription: '3D house designs, spatial studies, pavilions, and lighting',
    badgeClasses: 'bg-amber-50 text-amber-900 border-amber-200',
    symbol: '⌂',
  },
  '3d': {
    label: '3D & Shaders',
    shortDescription: 'Three.js scenes, procedural geometry, and material experiments',
    badgeClasses: 'bg-teal-50 text-teal-900 border-teal-200',
    symbol: '◆',
  },
  game: {
    label: 'Games',
    shortDescription: 'Interactive 3D and 2D mini-games, physics, and arcade loops',
    badgeClasses: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    symbol: '▶',
  },
  '2d-design': {
    label: '2D Design',
    shortDescription: 'Generative Canvas 2D compositions, typography, and graphic tools',
    badgeClasses: 'bg-rose-50 text-rose-900 border-rose-200',
    symbol: '◎',
  },
  animation: {
    label: 'Animation',
    shortDescription: 'Motion studies, spring physics, and procedural choreography',
    badgeClasses: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    symbol: '∿',
  },
}
