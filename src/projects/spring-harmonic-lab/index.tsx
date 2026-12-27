import { useCallback, useRef, useState } from 'react'
import { Canvas2DStage, type Canvas2DFrameContext } from '~/kits/canvas2d'
import {
  ControlSection,
  RangeControl,
  StageShell,
  ToggleControl,
} from '~/kits/ui'
import type { PlaygroundProjectProps } from '~/projects/registry'

interface SpringNode {
  y: number
  vy: number
}

/**
 * Spring Harmonic Lab — Interactive coupled-spring motion & wave animation study.
 * Reuses `Canvas2DStage` from `~/kits/canvas2d`.
 */
export default function SpringHarmonicLabProject({
  stageHeader,
}: PlaygroundProjectProps) {
  const [nodesCount, setNodesCount] = useState(28)
  const [stiffness, setStiffness] = useState(140)
  const [damping, setDamping] = useState(2.2)
  const [showVectors, setShowVectors] = useState(true)

  const nodesRef = useRef<SpringNode[]>([])
  const paramsRef = useRef({ nodesCount, stiffness, damping, showVectors })
  paramsRef.current = { nodesCount, stiffness, damping, showVectors }

  const triggerImpulse = useCallback(() => {
    const nodes = nodesRef.current
    if (nodes.length === 0) return
    const center = Math.floor(nodes.length / 2)
    for (let i = 0; i < nodes.length; i++) {
      const dist = Math.abs(i - center)
      const strength = Math.exp(-dist * 0.28) * 145
      const node = nodes[i]
      if (node) {
        node.y -= strength
        node.vy = 0
      }
    }
  }, [])

  const handleFrame = useCallback(
    ({ ctx, width, height, deltaSec, elapsedSec }: Canvas2DFrameContext) => {
      const cfg = paramsRef.current
      if (nodesRef.current.length !== cfg.nodesCount) {
        nodesRef.current = Array.from({ length: cfg.nodesCount }, (_, idx) => ({
          y: Math.sin(idx * 0.45) * 65,
          vy: 0,
        }))
      }

      const nodes = nodesRef.current
      const centerY = height / 2
      const padX = 48
      const usableW = Math.max(width - padX * 2, 20)

      // Coupled spring integration
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i]
        if (!node) continue
        const left = nodes[i - 1]?.y ?? 0
        const right = nodes[i + 1]?.y ?? 0
        const neighborAvg = (left + right) * 0.5
        const harmonicDrive = Math.sin(elapsedSec * 2.4 + i * 0.35) * 12

        const springForce =
          -cfg.stiffness * (node.y - neighborAvg * 0.72) + harmonicDrive * 14
        const dampingForce = -cfg.damping * node.vy
        const accel = springForce + dampingForce

        node.vy += accel * deltaSec
        node.y += node.vy * deltaSec
      }

      // Render stage
      ctx.fillStyle = '#0b1220'
      ctx.fillRect(0, 0, width, height)

      // Equilibrium baseline
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(padX, centerY)
      ctx.lineTo(width - padX, centerY)
      ctx.stroke()
      ctx.setLineDash([])

      // Connecting spline
      ctx.strokeStyle = '#14b8a6'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      nodes.forEach((node, i) => {
        const x = padX + (i / Math.max(nodes.length - 1, 1)) * usableW
        const y = centerY + node.y
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()

      // Nodes & optional velocity vectors
      nodes.forEach((node, i) => {
        const x = padX + (i / Math.max(nodes.length - 1, 1)) * usableW
        const y = centerY + node.y

        if (cfg.showVectors) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)'
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x, y + node.vy * 0.08)
          ctx.stroke()
        }

        ctx.fillStyle = '#5eead4'
        ctx.beginPath()
        ctx.arc(x, y, 4.5, 0, Math.PI * 2)
        ctx.fill()
      })
    },
    [],
  )

  return (
    <StageShell
      header={stageHeader}
      controlsLabel="Spring Harmonic Lab animation controls"
      stage={
        <Canvas2DStage
          ariaLabel="Coupled spring physics and harmonic motion wave animation"
          onFrame={handleFrame}
        />
      }
      overlay={
        <span className="rounded-md bg-slate-950/75 px-2.5 py-1 font-mono text-[11px] text-emerald-300 backdrop-blur">
          k={stiffness} · ζ={damping} · {nodesCount} oscillators
        </span>
      }
      controls={
        <>
          <ControlSection
            title="Spring Physics"
            description="Tune coupled spring stiffness and damping in real time"
          >
            <RangeControl
              label="Oscillators"
              value={nodesCount}
              min={10}
              max={52}
              step={2}
              onChange={setNodesCount}
            />
            <RangeControl
              label="Stiffness (k)"
              value={stiffness}
              min={40}
              max={280}
              step={10}
              onChange={setStiffness}
            />
            <RangeControl
              label="Damping"
              value={damping}
              min={0.4}
              max={8.0}
              step={0.2}
              onChange={setDamping}
            />
            <ToggleControl
              label="Show velocity vectors"
              checked={showVectors}
              onChange={setShowVectors}
            />
          </ControlSection>

          <ControlSection title="Interaction">
            <button
              type="button"
              onClick={triggerImpulse}
              className="min-h-11 w-full rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Send center impulse
            </button>
          </ControlSection>
        </>
      }
    />
  )
}
