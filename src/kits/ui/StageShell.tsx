import type { ReactNode } from 'react'

export interface StageShellProps {
  /** Primary interactive canvas / WebGL stage content. */
  stage: ReactNode
  /** Optional HUD overlay rendered inside the top-left of the canvas viewport. */
  overlay?: ReactNode
  /** Controls and inspector sidebar content. */
  controls: ReactNode
  /** Accessible title for the controls aside. */
  controlsLabel?: string
}

/**
 * Shared responsive playground layout pairing a large interactive stage
 * with a structured inspector/controls sidebar.
 */
export function StageShell({
  stage,
  overlay,
  controls,
  controlsLabel = 'Scene controls',
}: StageShellProps) {
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="relative h-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-xs sm:h-[540px] lg:col-span-8 lg:h-[600px]">
        {stage}
        {overlay && (
          <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap gap-2">
            {overlay}
          </div>
        )}
      </div>

      <aside
        aria-label={controlsLabel}
        className="flex flex-col justify-between space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4"
      >
        <div className="space-y-4">{controls}</div>
      </aside>
    </div>
  )
}
