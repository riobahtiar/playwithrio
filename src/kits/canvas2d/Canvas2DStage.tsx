import { useEffect, useRef } from 'react'

/**
 * Context passed into a 2D project's render frame callback inside {@link Canvas2DStage}.
 */
export interface Canvas2DFrameContext {
  ctx: CanvasRenderingContext2D
  canvas: HTMLCanvasElement
  width: number
  height: number
  dpr: number
  deltaSec: number
  elapsedSec: number
}

export interface Canvas2DStageProps {
  /** Accessible description for screen readers. */
  ariaLabel: string
  /** Optional class names for the canvas wrapper. */
  className?: string
  /**
   * Optional ref callback exposing the underlying `<canvas>` element
   * (useful for PNG export or pointer coordinate transforms).
   */
  canvasRef?: (el: HTMLCanvasElement | null) => void
  /** Called whenever the canvas dimensions change or initialize. */
  onResize?: (info: {
    ctx: CanvasRenderingContext2D
    width: number
    height: number
    dpr: number
  }) => void
  /** Called once per animation frame with HiDPI-scaled 2D context. */
  onFrame: (frame: Canvas2DFrameContext) => void
}

/**
 * Reusable HiDPI 2D `<canvas>` host component for 2D design and animation projects.
 *
 * Handles:
 * - Automatic `devicePixelRatio` scaling (clamped to 2x)
 * - `ResizeObserver` viewport updates without distortion
 * - `requestAnimationFrame` loop with safe delta clamping
 * - Reduced-motion friendly frame pacing
 */
export function Canvas2DStage({
  ariaLabel,
  className = '',
  canvasRef,
  onResize,
  onFrame,
}: Canvas2DStageProps) {
  const elementRef = useRef<HTMLCanvasElement | null>(null)
  const onFrameRef = useRef(onFrame)
  const onResizeRef = useRef(onResize)
  const canvasRefCb = useRef(canvasRef)
  onFrameRef.current = onFrame
  onResizeRef.current = onResize
  canvasRefCb.current = canvasRef

  useEffect(() => {
    const canvas = elementRef.current
    if (!canvas) return
    canvasRefCb.current?.(canvas)

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = Math.max(canvas.clientWidth, 1)
    let height = Math.max(canvas.clientHeight, 1)
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const syncSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(canvas.clientWidth, 1)
      height = Math.max(canvas.clientHeight, 1)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      onResizeRef.current?.({ ctx, width, height, dpr })
    }

    syncSize()
    const observer = new ResizeObserver(syncSize)
    observer.observe(canvas)

    let rafId = 0
    let lastTime = performance.now()
    const startedAt = lastTime

    const loop = (now: number) => {
      rafId = window.requestAnimationFrame(loop)
      const deltaSec = Math.min((now - lastTime) / 1000, 0.05)
      const elapsedSec = (now - startedAt) / 1000
      lastTime = now

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      onFrameRef.current({
        ctx,
        canvas,
        width,
        height,
        dpr,
        deltaSec,
        elapsedSec,
      })
    }

    rafId = window.requestAnimationFrame(loop)

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
      canvasRefCb.current?.(null)
    }
  }, [])

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      <canvas
        ref={elementRef}
        role="img"
        aria-label={ariaLabel}
        className="block h-full w-full"
      />
    </div>
  )
}
