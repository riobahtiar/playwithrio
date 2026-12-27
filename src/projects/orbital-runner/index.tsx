import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  ThreeStage,
  createStudioLighting,
  type ThreeStageContext,
} from '~/kits/three'
import { ControlSection, RangeControl, StageShell } from '~/kits/ui'
import type { PlaygroundProjectProps } from '~/projects/registry'

const LANES = [-2.6, 0, 2.6] as const

interface Obstacle {
  mesh: THREE.Mesh
  lane: number
}

/**
 * Orbital Lane Runner — Interactive 3D arcade dodging mini-game built with Three.js.
 * Reuses `ThreeStage` and `createStudioLighting` from `~/kits/three`.
 */
export default function OrbitalRunnerProject({
  stageHeader,
}: PlaygroundProjectProps) {
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0)
  const [gameOver, setGameOver] = useState(false)

  const laneIndexRef = useRef(1)
  const speedRef = useRef(speedMultiplier)
  speedRef.current = speedMultiplier
  const gameOverRef = useRef(false)
  const scoreRef = useRef(0)
  const resetHandlerRef = useRef<(() => void) | null>(null)

  const moveLane = useCallback((delta: -1 | 1) => {
    if (gameOverRef.current) return
    laneIndexRef.current = Math.max(
      0,
      Math.min(LANES.length - 1, laneIndexRef.current + delta),
    )
  }, [])

  const restartGame = useCallback(() => {
    resetHandlerRef.current?.()
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        moveLane(-1)
      } else if (
        event.key === 'ArrowRight' ||
        event.key === 'd' ||
        event.key === 'D'
      ) {
        moveLane(1)
      } else if (
        (event.key === ' ' || event.key === 'r' || event.key === 'R') &&
        gameOverRef.current
      ) {
        event.preventDefault()
        restartGame()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [moveLane, restartGame])

  const handleSetup = useCallback(({ scene }: ThreeStageContext) => {
    const rig = createStudioLighting('night', 24)
    rig.applyPreset('night', scene)
    scene.add(rig.group)

    // Glowing track deck
    const track = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.3, 80),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.5,
        metalness: 0.4,
      }),
    )
    track.position.set(0, -0.15, -24)
    track.receiveShadow = true
    scene.add(track)

    // Lane divider strips
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.85,
    })
    for (const x of [-3.9, -1.3, 1.3, 3.9]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 76), railMat)
      rail.position.set(x, 0.04, -24)
      scene.add(rail)
    }

    // Player craft
    const craftGroup = new THREE.Group()
    const hull = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 1.8, 4),
      new THREE.MeshStandardMaterial({
        color: 0x2dd4bf,
        emissive: 0x0f766e,
        emissiveIntensity: 0.7,
        roughness: 0.25,
        metalness: 0.65,
      }),
    )
    hull.rotation.x = -Math.PI / 2
    hull.rotation.z = Math.PI / 4
    hull.castShadow = true
    craftGroup.add(hull)
    craftGroup.position.set(0, 0.65, 4)
    scene.add(craftGroup)

    // Pool of procedural obstacles
    const obstacleGeo = new THREE.BoxGeometry(1.65, 1.65, 1.65)
    const obstacleMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.4,
    })

    const obstacles: Obstacle[] = Array.from({ length: 10 }, (_, idx) => {
      const lane = idx % LANES.length
      const mesh = new THREE.Mesh(obstacleGeo, obstacleMat)
      mesh.castShadow = true
      mesh.position.set(LANES[lane] ?? 0, 0.82, -16 - idx * 8.5)
      scene.add(mesh)
      return { mesh, lane }
    })

    const reset = () => {
      laneIndexRef.current = 1
      craftGroup.position.x = 0
      craftGroup.rotation.z = 0
      gameOverRef.current = false
      scoreRef.current = 0
      setScore(0)
      setGameOver(false)
      obstacles.forEach((ob, idx) => {
        const lane = Math.floor(Math.random() * LANES.length)
        ob.lane = lane
        ob.mesh.position.set(LANES[lane] ?? 0, 0.82, -18 - idx * 8.5)
      })
    }

    resetHandlerRef.current = reset

    return {
      onFrame: (delta: number, elapsed: number) => {
        const targetX = LANES[laneIndexRef.current] ?? 0
        const dx = targetX - craftGroup.position.x
        craftGroup.position.x += dx * Math.min(1, delta * 14)
        craftGroup.rotation.z = THREE.MathUtils.clamp(-dx * 0.35, -0.5, 0.5)
        craftGroup.position.y = 0.65 + Math.sin(elapsed * 6) * 0.06

        if (gameOverRef.current) return

        const velocity = (15 + Math.min(scoreRef.current * 0.08, 14)) * speedRef.current
        scoreRef.current += delta * 20 * speedRef.current
        const roundedScore = Math.floor(scoreRef.current)
        setScore((prev) => (prev === roundedScore ? prev : roundedScore))

        for (const ob of obstacles) {
          ob.mesh.position.z += velocity * delta
          ob.mesh.rotation.y += delta * 1.4

          // Collision test against player craft at z = 4
          if (
            Math.abs(ob.mesh.position.z - craftGroup.position.z) < 1.25 &&
            Math.abs(ob.mesh.position.x - craftGroup.position.x) < 1.1
          ) {
            gameOverRef.current = true
            setGameOver(true)
            setBestScore((prev) => Math.max(prev, Math.floor(scoreRef.current)))
          }

          if (ob.mesh.position.z > 10) {
            const nextLane = Math.floor(Math.random() * LANES.length)
            ob.lane = nextLane
            ob.mesh.position.set(
              LANES[nextLane] ?? 0,
              0.82,
              -72 - Math.random() * 14,
            )
          }
        }
      },
      onDispose: () => {
        resetHandlerRef.current = null
        obstacleGeo.dispose()
        obstacleMat.dispose()
        railMat.dispose()
      },
    }
  }, [])

  return (
    <StageShell
      header={stageHeader}
      controlsLabel="Orbital Lane Runner game controls"
      stage={
        <ThreeStage
          cameraPosition={[0, 5.2, 11.2]}
          cameraTarget={[0, 0.8, -6]}
          enableOrbit={false}
          backgroundColor={0x0b1120}
          ariaLabel="3D Orbital Lane Runner arcade game canvas"
          onSetup={handleSetup}
        />
      }
      overlay={
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-slate-950/85 px-2.5 py-1 font-mono text-xs font-semibold text-teal-300">
            SCORE {score}
          </span>
          <span className="rounded-md bg-slate-950/85 px-2.5 py-1 font-mono text-xs text-slate-300">
            BEST {bestScore}
          </span>
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={() => moveLane(-1)}
              aria-label="Steer left"
              className="min-h-9 rounded-lg border border-white/20 bg-slate-950/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => moveLane(1)}
              aria-label="Steer right"
              className="min-h-9 rounded-lg border border-white/20 bg-slate-950/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur"
            >
              →
            </button>
          </div>
          {gameOver && (
            <button
              type="button"
              onClick={restartGame}
              className="rounded-md bg-rose-600 px-2.5 py-1 font-mono text-xs font-semibold text-white hover:bg-rose-700"
            >
              COLLISION · TAP OR PRESS R TO RESTART
            </button>
          )}
        </div>
      }
      controls={
        <>
          <ControlSection
            title="Flight Controls"
            description="Use A / D or Left / Right arrow keys, or tap below"
          >
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => moveLane(-1)}
                className="min-h-11 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
              >
                ← Steer Left
              </button>
              <button
                type="button"
                onClick={() => moveLane(1)}
                className="min-h-11 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
              >
                Steer Right →
              </button>
            </div>

            <button
              type="button"
              onClick={restartGame}
              className="min-h-11 w-full rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              {gameOver ? 'Play again' : 'Restart run'}
            </button>
          </ControlSection>

          <ControlSection title="Difficulty">
            <RangeControl
              label="Cruise speed"
              value={speedMultiplier}
              min={0.6}
              max={1.8}
              step={0.1}
              unit="x"
              onChange={setSpeedMultiplier}
            />
          </ControlSection>
        </>
      }
    />
  )
}
