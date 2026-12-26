import {
  CATEGORY_META,
  type ProjectCategory,
  type ProjectEngine,
  type ProjectStatus,
  type RouteSsrMode,
} from '~/platform/types'

const STATUS_META: Record<
  ProjectStatus,
  { label: string; symbol: string; classes: string }
> = {
  featured: {
    label: 'Featured',
    symbol: '★',
    classes: 'bg-teal-50 text-teal-900 border-teal-200',
  },
  interactive: {
    label: 'Interactive',
    symbol: '●',
    classes: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  },
  prototype: {
    label: 'Prototype',
    symbol: '○',
    classes: 'bg-slate-100 text-slate-700 border-slate-300',
  },
}

/**
 * Accessible category badge pairing an icon glyph with text (never color alone).
 */
export function CategoryBadge({ category }: { category: ProjectCategory }) {
  const meta = CATEGORY_META[category]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClasses}`}
    >
      <span aria-hidden="true">{meta.symbol}</span>
      <span>{meta.label}</span>
    </span>
  )
}

/**
 * Accessible project status badge.
 */
export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const meta = STATUS_META[status]
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.classes}`}
    >
      <span aria-hidden="true">{meta.symbol}</span>
      <span>{meta.label}</span>
    </span>
  )
}

/**
 * Monospace badge indicating the graphics engine (Three.js, Canvas 2D, SVG, CSS).
 */
export function EngineBadge({ engine }: { engine: ProjectEngine }) {
  return (
    <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700">
      {engine}
    </span>
  )
}

/**
 * Badge displaying the active TanStack Start SSR mode for a route.
 */
export function SsrModeBadge({ mode }: { mode: RouteSsrMode }) {
  const classes =
    mode === 'ssr: true'
      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
      : mode === "ssr: 'data-only'"
        ? 'bg-sky-50 text-sky-900 border-sky-200'
        : 'bg-violet-50 text-violet-900 border-violet-200'

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs font-medium ${classes}`}
    >
      {mode}
    </span>
  )
}
