import { useCallback, useRef, useState } from 'react'
import { Canvas2DStage, type Canvas2DFrameContext } from '~/kits/canvas2d'
import {
  ControlSection,
  RangeControl,
  SegmentedControl,
  StageShell,
  ToggleControl,
} from '~/kits/ui'
import type { PlaygroundProjectProps } from '~/projects/registry'

type PaletteKey = 'mineral' | 'terracotta' | 'midnight' | 'botanical'

const PALETTES: Record<PaletteKey, { bg: string; strokes: readonly string[] }> = {
  mineral: {
    bg: '#0f172a',
    strokes: ['#14b8a6', '#38bdf8', '#99f6e4', '#e2e8f0'],
  },
  terracotta: {
    bg: '#1c1917',
    strokes: ['#f97316', '#fbbf24', '#fed7aa', '#f43f5e'],
  },
  midnight: {
    bg: '#090d1f',
    strokes: ['#818cf8', '#c084fc', '#38bdf8', '#f472b6'],
  },
  botanical: {
    bg: '#0b1912',
    strokes: ['#34d399', '#a3e635', '#fef08a', '#6ee7b7'],
  },
}

const PALETTE_OPTIONS: ReadonlyArray<{ value: PaletteKey; label: string }> = [
  { value: 'mineral', label: 'Mineral' },
  { value: 'terracotta', label: 'Terracotta' },
  { value: 'midnight', label: 'Midnight' },
  { value: 'botanical', label: 'Botanical' },
]

interface Particle {
  x: number
  y: number
  colorIndex: number
}

/**
 * Flow Field Atelier — Generative 2D design studio on HiDPI Canvas.
 * Reuses `Canvas2DStage` from `~/kits/canvas2d` and exports artwork to PNG.
 */
export default function FlowFieldAtelierProject({
  stageHeader,
}: PlaygroundProjectProps) {
  const [palette, setPalette] = useState<PaletteKey>('mineral')
  const [particleCount, setParticleCount] = useState(420)
  const [turbulence, setTurbulence] = useState(3.2)
  const [paused, setPaused] = useState(false)

  const canvasElRef = useRef<HTMLCanvasElement | null>(null)
  const particlesRef = useRef<Particle[]>([])
  const needsClearRef = useRef(true)

  const stateRef = useRef({ palette, particleCount, turbulence, paused })
  stateRef.current = { palette, particleCount, turbulence, paused }

  const reseed = useCallback((width: number, height: number, count: number) => {
    particlesRef.current = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      colorIndex: i % 4,
    }))
    needsClearRef.current = true
  }, [])

  const handleResize = useCallback(
    ({
      ctx,
      width,
      height,
    }: {
      ctx: CanvasRenderingContext2D
      width: number
      height: number
    }) => {
      if (particlesRef.current.length === 0) {
        reseed(width, height, stateRef.current.particleCount)
      } else {
        // Fill background cleanly after resize without discarding active particle state
        ctx.fillStyle = PALETTES[stateRef.current.palette].bg
        ctx.fillRect(0, 0, width, height)
      }
    },
    [reseed],
  )

  const handleFrame = useCallback(
    ({ ctx, width, height, elapsedSec }: Canvas2DFrameContext) => {
      const cfg = stateRef.current
      const pal = PALETTES[cfg.palette]

      if (particlesRef.current.length !== cfg.particleCount) {
        reseed(width, height, cfg.particleCount)
      }

      if (needsClearRef.current) {
        ctx.fillStyle = pal.bg
        ctx.fillRect(0, 0, width, height)
        needsClearRef.current = false
      }

      if (cfg.paused) return

      // Gentle veil fade so ribbons glow without muddying
      ctx.fillStyle = `${pal.bg}08`
      ctx.fillRect(0, 0, width, height)

      const scale = 0.004 * cfg.turbulence
      ctx.lineWidth = 1.25

      for (const p of particlesRef.current) {
        const angle =
          Math.sin(p.x * scale + elapsedSec * 0.25) * Math.PI +
          Math.cos(p.y * scale - elapsedSec * 0.2) * Math.PI

        const nx = p.x + Math.cos(angle) * 2.1
        const ny = p.y + Math.sin(angle) * 2.1

        ctx.strokeStyle = pal.strokes[p.colorIndex] ?? '#14b8a6'
        ctx.beginPath()
        ctx.moveTo(p.x, p.y)
        ctx.lineTo(nx, ny)
        ctx.stroke()

        p.x = nx
        p.y = ny

        if (p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
          p.x = Math.random() * width
          p.y = Math.random() * height
        }
      }
    },
    [reseed],
  )

  function handleClearCanvas() {
    needsClearRef.current = true
  }

  function handleExportPng() {
    const canvas = canvasElRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `flow-field-${palette}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <StageShell
      header={stageHeader}
      controlsLabel="Flow Field Atelier 2D design controls"
      stage={
        <Canvas2DStage
          ariaLabel="Generative 2D flow field ribbon artwork canvas"
          canvasRef={(el) => {
            canvasElRef.current = el
          }}
          onResize={handleResize}
          onFrame={handleFrame}
        />
      }
      overlay={
        <span className="rounded-md bg-slate-950/75 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur">
          {particleCount} ribbons · {palette}
        </span>
      }
      controls={
        <>
          <ControlSection title="Color Palette">
            <SegmentedControl
              legend="Studio palette"
              options={PALETTE_OPTIONS}
              value={palette}
              onChange={(next) => {
                setPalette(next)
                needsClearRef.current = true
              }}
            />
          </ControlSection>

          <ControlSection title="Field Parameters">
            <RangeControl
              label="Ribbons"
              value={particleCount}
              min={120}
              max={900}
              step={20}
              onChange={setParticleCount}
            />
            <RangeControl
              label="Turbulence"
              value={turbulence}
              min={1.0}
              max={6.0}
              step={0.2}
              onChange={setTurbulence}
            />
            <ToggleControl
              label="Pause simulation"
              checked={paused}
              onChange={setPaused}
            />
          </ControlSection>

          <ControlSection title="Output">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleClearCanvas}
                className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Clear canvas
              </button>
              <button
                type="button"
                onClick={handleExportPng}
                className="min-h-10 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800"
              >
                Export PNG
              </button>
            </div>
          </ControlSection>
        </>
      }
    />
  )
}
