import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  ThreeStage,
  createArchitecturalGround,
  createArchitecturalMaterials,
  createStudioLighting,
  disposeObjectTree,
  type ArchitecturalMaterialPalette,
  type LightingPreset,
  type StudioLightingRig,
  type ThreeStageContext,
} from '~/kits/three'
import {
  ControlSection,
  RangeControl,
  SegmentedControl,
  StageShell,
  ToggleControl,
} from '~/kits/ui'
import {
  createArchitecturalSlab,
  createGlassCurtainWall,
  createTimberColonnade,
} from '~/projects/modern-pavilion/exports'
import type { PlaygroundProjectProps } from '~/projects/registry'

const LIGHTING_OPTIONS: ReadonlyArray<{ value: LightingPreset; label: string }> = [
  { value: 'morning', label: 'Morning' },
  { value: 'noon', label: 'Noon' },
  { value: 'golden', label: 'Golden Hour' },
  { value: 'night', label: 'Night' },
]

/**
 * Terraced Courtyard Tower — Parametric multi-story architectural study.
 *
 * Explicitly demonstrates cross-project reuse: imports `createArchitecturalSlab`,
 * `createGlassCurtainWall`, and `createTimberColonnade` from
 * `~/projects/modern-pavilion/exports` without coupling to that project's scene.
 */
export default function CourtyardTowerProject({
  stageHeader,
  presets,
}: PlaygroundProjectProps) {
  const [floors, setFloors] = useState(5)
  const [twistDeg, setTwistDeg] = useState(8)
  const [lighting, setLighting] = useState<LightingPreset>('noon')
  const [wireframe, setWireframe] = useState(false)
  const [autoRotate, setAutoRotate] = useState(true)

  const sceneRef = useRef<THREE.Scene | null>(null)
  const rigRef = useRef<StudioLightingRig | null>(null)
  const materialsRef = useRef<ArchitecturalMaterialPalette | null>(null)
  const towerRootRef = useRef<THREE.Group | null>(null)
  const autoRotateRef = useRef(autoRotate)
  autoRotateRef.current = autoRotate

  const rebuildTower = useCallback(
    (floorCount: number, twistPerFloorDeg: number) => {
      const root = towerRootRef.current
      const materials = materialsRef.current
      if (!root || !materials) return

      while (root.children.length > 0) {
        const child = root.children[0]
        if (child) {
          root.remove(child)
          // Dispose geometries only (materials are owned by the shared palette)
          child.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.geometry.dispose()
            }
          })
        }
      }

      const floorHeight = 2.5
      for (let i = 0; i < floorCount; i++) {
        const level = new THREE.Group()
        const scale = Math.max(0.62, 1 - i * 0.055)
        const span = 6.2 * scale
        const yBase = i * floorHeight

        // Reused from ~/projects/modern-pavilion/exports
        const slab = createArchitecturalSlab({
          width: span + 1.2,
          depth: span + 1.2,
          thickness: 0.28,
          material: materials.concrete,
        })
        slab.position.y = 0.14
        level.add(slab)

        // Four perimeter glass curtain walls reused from modern-pavilion
        const glassHeight = floorHeight - 0.3
        const front = createGlassCurtainWall({
          width: span - 0.6,
          height: glassHeight,
          bays: 3,
          materials,
        })
        front.position.set(0, 0.28, (span - 0.6) / 2)
        level.add(front)

        const back = createGlassCurtainWall({
          width: span - 0.6,
          height: glassHeight,
          bays: 3,
          materials,
        })
        back.position.set(0, 0.28, -(span - 0.6) / 2)
        level.add(back)

        // Timber terrace screen along one facade
        const louvers = createTimberColonnade({
          count: 7,
          spacing: (span - 0.8) / 6,
          height: glassHeight,
          profile: [0.12, 0.2],
          material: materials.warmTimber,
        })
        louvers.rotation.y = Math.PI / 2
        louvers.position.set((span - 0.4) / 2, 0.28, 0)
        level.add(louvers)

        // Warm interior core column
        const core = new THREE.Mesh(
          new THREE.BoxGeometry(1.5 * scale, glassHeight, 1.5 * scale),
          i % 2 === 0 ? materials.plaster : materials.accentEmissive,
        )
        core.position.y = 0.28 + glassHeight / 2
        core.castShadow = true
        level.add(core)

        level.position.y = yBase
        level.rotation.y = THREE.MathUtils.degToRad(i * twistPerFloorDeg)
        root.add(level)
      }

      // Crown roof slab
      const topScale = Math.max(0.62, 1 - (floorCount - 1) * 0.055)
      const crown = createArchitecturalSlab({
        width: 6.2 * topScale + 1.1,
        depth: 6.2 * topScale + 1.1,
        thickness: 0.28,
        material: materials.concrete,
      })
      crown.position.y = floorCount * floorHeight + 0.14
      crown.rotation.y = THREE.MathUtils.degToRad(
        (floorCount - 1) * twistPerFloorDeg,
      )
      root.add(crown)
    },
    [],
  )

  const handleSetup = useCallback(
    ({ scene }: ThreeStageContext) => {
      sceneRef.current = scene
      const materials = createArchitecturalMaterials()
      materialsRef.current = materials

      const rig = createStudioLighting('noon', 24)
      rig.applyPreset('noon', scene)
      scene.add(rig.group)
      rigRef.current = rig

      scene.add(createArchitecturalGround({ size: 70, color: 0xe2e8f0 }))

      const towerRoot = new THREE.Group()
      towerRoot.name = 'courtyard-tower-root'
      scene.add(towerRoot)
      towerRootRef.current = towerRoot

      rebuildTower(5, 8)

      return {
        onFrame: (delta: number) => {
          if (autoRotateRef.current && towerRootRef.current) {
            towerRootRef.current.rotation.y += delta * 0.18
          }
        },
        onDispose: () => {
          disposeObjectTree(towerRoot)
          materials.dispose()
        },
      }
    },
    [rebuildTower],
  )

  useEffect(() => {
    rebuildTower(floors, twistDeg)
  }, [floors, twistDeg, rebuildTower])

  useEffect(() => {
    if (rigRef.current && sceneRef.current) {
      rigRef.current.applyPreset(lighting, sceneRef.current)
    }
  }, [lighting])

  useEffect(() => {
    materialsRef.current?.setWireframe(wireframe)
  }, [wireframe])

  function applyPreset(params: Record<string, string | number | boolean>) {
    if (typeof params.floors === 'number') setFloors(params.floors)
    if (typeof params.twistDeg === 'number') setTwistDeg(params.twistDeg)
    if (
      params.lighting === 'morning' ||
      params.lighting === 'noon' ||
      params.lighting === 'golden' ||
      params.lighting === 'night'
    ) {
      setLighting(params.lighting)
    }
    if (typeof params.wireframe === 'boolean') setWireframe(params.wireframe)
  }

  return (
    <StageShell
      header={stageHeader}
      controlsLabel="Courtyard Tower parametric controls"
      stage={
        <ThreeStage
          cameraPosition={[15, 13, 17]}
          cameraTarget={[0, 6.2, 0]}
          ariaLabel="Parametric 3D terraced courtyard tower reusing Modern Pavilion components"
          onSetup={handleSetup}
        />
      }
      overlay={
        <>
          <span className="rounded-md bg-slate-900/80 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur">
            Drag to orbit · Scroll to zoom
          </span>
          <span className="rounded-md bg-teal-600/90 px-2.5 py-1 font-mono text-[11px] font-medium text-white">
            {floors} floors · {twistDeg}°/floor
          </span>
        </>
      }
      controls={
        <>
          <ControlSection
            title="Parametric Massing"
            description="Adjust floor count and terrace rotation"
          >
            <RangeControl
              label="Stories"
              value={floors}
              min={3}
              max={9}
              onChange={setFloors}
            />
            <RangeControl
              label="Floor twist"
              value={twistDeg}
              min={0}
              max={18}
              unit="°"
              onChange={setTwistDeg}
            />
          </ControlSection>

          <ControlSection title="Lighting & Display">
            <SegmentedControl
              legend="Time of day"
              options={LIGHTING_OPTIONS}
              value={lighting}
              onChange={setLighting}
            />
            <ToggleControl
              label="Slow turntable rotation"
              checked={autoRotate}
              onChange={setAutoRotate}
            />
            <ToggleControl
              label="Structural wireframe"
              checked={wireframe}
              onChange={setWireframe}
            />
          </ControlSection>

          {presets.length > 0 && (
            <ControlSection title="Saved Views">
              <div className="flex flex-wrap gap-1.5">
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.params)}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:border-teal-600 hover:bg-teal-50"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </ControlSection>
          )}
        </>
      }
    />
  )
}
