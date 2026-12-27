import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { disposeObjectTree } from './materials'

/**
 * Context passed into a project's `onSetup` callback inside {@link ThreeStage}.
 */
export interface ThreeStageContext {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  controls: OrbitControls | null
  container: HTMLDivElement
}

/**
 * Optional lifecycle hooks returned from a project's `onSetup` callback.
 */
export interface ThreeStageHandlers {
  /** Called once per animation frame with frame delta (seconds) and total elapsed time (seconds). */
  onFrame?: (deltaSec: number, elapsedSec: number) => void
  /** Called before the renderer and scene are disposed on unmount. */
  onDispose?: () => void
}

export interface ThreeStageProps {
  /** Initial camera position `[x, y, z]`. Defaults to `[11, 8, 12]`. */
  cameraPosition?: [number, number, number]
  /** Initial orbit look-at target `[x, y, z]`. Defaults to `[0, 1.5, 0]`. */
  cameraTarget?: [number, number, number]
  /** Field of view in degrees. Defaults to `45`. */
  fov?: number
  /** Enable damped `OrbitControls`. Defaults to `true`. */
  enableOrbit?: boolean
  /** Initial background hex color. Defaults to `0xf1f5f9`. */
  backgroundColor?: number
  /** Accessible label for the rendered WebGL canvas. */
  ariaLabel: string
  /** Optional CSS class names applied to the outer container. */
  className?: string
  /**
   * Scene setup callback executed once when the WebGL stage mounts.
   * Populate the scene and optionally return `{ onFrame, onDispose }`.
   */
  onSetup: (context: ThreeStageContext) => ThreeStageHandlers | void
}

/**
 * Reusable Three.js WebGL host component.
 *
 * Handles:
 * - HiDPI pixel ratio clamping (`min(devicePixelRatio, 2)`)
 * - Shadow mapping and ACES filmic tone mapping
 * - `ResizeObserver`-driven responsive viewport resizing
 * - Optional damped `OrbitControls`
 * - `requestAnimationFrame` loop with delta clamping
 * - Complete WebGL resource cleanup on unmount
 */
export function ThreeStage({
  cameraPosition = [11, 8, 12],
  cameraTarget = [0, 1.5, 0],
  fov = 45,
  enableOrbit = true,
  backgroundColor = 0xf1f5f9,
  ariaLabel,
  className = '',
  onSetup,
}: ThreeStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const setupRef = useRef(onSetup)
  setupRef.current = onSetup
  const initialCameraRef = useRef({ cameraPosition, cameraTarget })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const { cameraPosition: initPos, cameraTarget: initTarget } =
      initialCameraRef.current

    const width = Math.max(container.clientWidth, 1)
    const height = Math.max(container.clientHeight, 1)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(backgroundColor)

    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 200)
    camera.position.set(...initPos)
    camera.lookAt(...initTarget)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.domElement.setAttribute('role', 'img')
    renderer.domElement.setAttribute('aria-label', ariaLabel)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    container.appendChild(renderer.domElement)

    let controls: OrbitControls | null = null
    if (enableOrbit) {
      controls = new OrbitControls(camera, renderer.domElement)
      controls.enableDamping = true
      controls.dampingFactor = 0.06
      controls.maxPolarAngle = Math.PI / 2 - 0.03
      controls.minDistance = 3
      controls.maxDistance = 42
      controls.target.set(...initTarget)
      controls.update()
    }

    const handlers = setupRef.current({
      scene,
      camera,
      renderer,
      controls,
      container,
    })

    const resizeObserver = new ResizeObserver(() => {
      const nextWidth = Math.max(container.clientWidth, 1)
      const nextHeight = Math.max(container.clientHeight, 1)
      camera.aspect = nextWidth / nextHeight
      camera.updateProjectionMatrix()
      renderer.setSize(nextWidth, nextHeight)
    })
    resizeObserver.observe(container)

    let rafId = 0
    let lastTime = performance.now()
    const startedAt = lastTime

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate)
      const deltaSec = Math.min((now - lastTime) / 1000, 0.05)
      const elapsedSec = (now - startedAt) / 1000
      lastTime = now

      handlers?.onFrame?.(deltaSec, elapsedSec)
      controls?.update()
      renderer.render(scene, camera)
    }

    rafId = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      handlers?.onDispose?.()
      controls?.dispose()
      disposeObjectTree(scene)
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [ariaLabel, backgroundColor, enableOrbit, fov])

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden ${className}`}
    />
  )
}
