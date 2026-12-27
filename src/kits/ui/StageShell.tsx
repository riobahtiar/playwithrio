import { useEffect, useRef, useState, type ReactNode } from 'react'

export interface StageShellProps {
  /** Primary interactive 3D WebGL or 2D Canvas viewport. */
  stage: ReactNode
  /** Optional subtle HUD pill(s) shown at the bottom-left of the canvas. */
  overlay?: ReactNode
  /** Interactive scene controls rendered inside the collapsible floating panel. */
  controls: ReactNode
  /** Accessible label for the controls panel. */
  controlsLabel?: string
  /** Optional top-left floating header slot (back button + project title). */
  header?: ReactNode
  /** Whether the controls drawer starts open on wide viewports (`>= 768px`). Defaults to `true`. */
  defaultControlsOpen?: boolean
}

/**
 * Full-bleed interactive studio viewport shell.
 *
 * Maximizes space for 3D and 2D canvases while keeping scene controls in a
 * sleek, collapsible floating drawer with a native fullscreen toggle.
 */
export function StageShell({
  stage,
  overlay,
  controls,
  controlsLabel = 'Scene controls',
  header,
  defaultControlsOpen = true,
}: StageShellProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [controlsOpen, setControlsOpen] = useState<boolean>(() => {
    if (!defaultControlsOpen) return false
    return typeof window !== 'undefined' ? window.innerWidth >= 768 : false
  })
  const [fullscreenSupported, setFullscreenSupported] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    setFullscreenSupported(Boolean(document.fullscreenEnabled))

    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current)
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange)
    }
  }, [])

  async function handleToggleFullscreen() {
    const el = containerRef.current
    if (!el || !document.fullscreenEnabled) return
    try {
      if (document.fullscreenElement !== el) {
        await el.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      // Ignore fullscreen denial
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative h-[calc(100dvh-3.75rem)] min-h-[540px] w-full overflow-hidden bg-slate-950"
    >
      {/* Full-bleed interactive canvas stage */}
      <div className="absolute inset-0">{stage}</div>

      {/* Top-left floating project header */}
      {header && (
        <div className="pointer-events-none absolute top-4 left-4 z-20 flex max-w-[calc(100%-11rem)] flex-wrap items-center gap-2">
          <div className="pointer-events-auto">{header}</div>
        </div>
      )}

      {/* Top-right floating toolbar (Fullscreen + Controls toggle) */}
      <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
        {fullscreenSupported && (
          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label="Toggle fullscreen"
            aria-pressed={isFullscreen}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-xs font-medium text-white shadow-sm backdrop-blur-md transition hover:bg-slate-900/90"
          >
            <span aria-hidden="true">{isFullscreen ? '⤡' : '⤢'}</span>
            <span className="hidden sm:inline">
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setControlsOpen((open) => !open)}
          aria-expanded={controlsOpen}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2 text-xs font-medium text-white shadow-sm backdrop-blur-md transition hover:bg-slate-900/90"
        >
          <span aria-hidden="true">{controlsOpen ? '✕' : '⚙'}</span>
          <span>{controlsOpen ? 'Hide Controls' : 'Controls'}</span>
        </button>
      </div>

      {/* Bottom-left subtle interaction / score overlay */}
      {overlay && (
        <div className="pointer-events-none absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-2">
          {overlay}
        </div>
      )}

      {/* Collapsible floating controls drawer */}
      {controlsOpen && (
        <aside
          aria-label={controlsLabel}
          className="absolute top-16 right-4 bottom-4 z-20 flex w-[min(20rem,calc(100vw-2rem))] flex-col overflow-y-auto rounded-2xl border border-slate-200/80 bg-white/92 p-4 shadow-xl backdrop-blur-md"
        >
          <div className="space-y-4">{controls}</div>
        </aside>
      )}
    </div>
  )
}
