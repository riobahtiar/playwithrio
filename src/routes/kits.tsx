import { Link, createFileRoute } from '@tanstack/react-router'
import { CategoryBadge, SsrModeBadge } from '~/kits/ui'
import { getAllProjectReusableExports } from '~/projects/registry'

const SHARED_KITS = [
  {
    name: '~/kits/three',
    purpose: 'Three.js WebGL stage, architectural lighting, PBR materials, and ground helpers',
    exports: [
      'ThreeStage — Responsive WebGLRenderer + OrbitControls + RAF + automatic GPU disposal',
      'createStudioLighting — Morning / Noon / Golden Hour / Night shadow rigs',
      'createArchitecturalMaterials — Concrete, warm timber, dark steel, plaster, water, glass',
      'createArchitecturalGround — Shadow-receiving ground plane + metric grid',
      'disposeObjectTree — Recursive Three.js geometry/material memory cleanup',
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
    purpose: 'Consistent accessible playground chrome and scene inspector controls',
    exports: [
      'StageShell — Responsive 8/4 viewport and controls sidebar layout',
      'ControlSection, RangeControl, SegmentedControl, ToggleControl — Accessible HUD inputs',
      'CategoryBadge, EngineBadge, ProjectStatusBadge, SsrModeBadge — Non-color-only badges',
    ],
  },
] as const

/**
 * Reusable Kits & Cross-Project Exports Directory (`/kits`).
 * Server-rendered catalog helping humans and AI agents discover existing
 * building blocks before writing duplicate code.
 */
export const Route = createFileRoute('/kits')({
  ssr: true,
  head: () => ({
    meta: [
      { title: 'Reusable Kits & Exports — PlayWithRio' },
      {
        name: 'description',
        content:
          'Shared Three.js, Canvas 2D, and UI kits plus public cross-project exports available across the PlayWithRio playground.',
      },
    ],
  }),
  component: KitsCatalogPage,
})

function KitsCatalogPage() {
  const crossProjectExports = getAllProjectReusableExports()

  return (
    <div className="space-y-8">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <SsrModeBadge mode="ssr: true" />
          <span className="font-mono text-xs text-slate-500">
            Layered Reuse Architecture
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
          Reusable Kits &amp; Cross-Project Exports
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Projects share code through two explicit, cycle-free channels: foundational
          building blocks live in <code className="font-mono">src/kits/*</code>, while
          domain-specific primitives created inside Project A can be exposed to
          Project B through <code className="font-mono">src/projects/&lt;slug&gt;/exports.ts</code>.
        </p>
      </header>

      <section aria-labelledby="shared-kits-heading" className="space-y-4">
        <h2 id="shared-kits-heading" className="text-lg font-semibold text-slate-900">
          Core Shared Kits (<code className="font-mono text-base">src/kits/</code>)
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

      <section aria-labelledby="cross-exports-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="cross-exports-heading"
            className="text-lg font-semibold text-slate-900"
          >
            Public Cross-Project Exports (<code className="font-mono text-base">exports.ts</code>)
          </h2>
          <span className="text-xs text-slate-500">
            Example: Courtyard Tower imports directly from Modern Pavilion
          </span>
        </div>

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
    </div>
  )
}
