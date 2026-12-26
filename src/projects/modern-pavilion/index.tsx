import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  ThreeStage,
  createArchitecturalGround,
  createArchitecturalMaterials,
  createStudioLighting,
  type ArchitecturalMaterialPalette,
  type LightingPreset,
  type StudioLightingRig,
  type ThreeStageContext,
} from '~/kits/three'
import {
  ControlSection,
  SegmentedControl,
  StageShell,
  ToggleControl,
} from '~/kits/ui'
import type { PlaygroundProjectProps } from '~/projects/registry'
import {
  createArchitecturalSlab,
  createGlassCurtainWall,
  createTimberColonnade,
} from './exports'

const LIGHTING_OPTIONS: ReadonlyArray<{ value: LightingPreset; label: string }> = [
  { value: 'morning', label: 'Morning' },
  { value: 'noon', label: 'Noon' },
  { value: 'golden', label: 'Golden Hour' },
  { value: 'night', label: 'Night' },
]

/**
 * Modern Cantilever Pavilion — Interactive 3D architectural house study.
 * Demonstrates reusable Three.js kits and exports architectural primitives
 * consumed by other projects in `src/projects/`.
 */
export default function ModernPavilionProject({
  presets,
  onSavePreset,
}: PlaygroundProjectProps) {
  const [lighting, setLighting] = useState<LightingPreset>('golden')
  const [roofCutaway, setRoofCutaway] = useState(false)
  const [wireframe, setWireframe] = useState(false)
  const [poolShimmer, setPoolShimmer] = useState(true)
  const [presetName, setPresetName] = useState('')
  const [savingPreset, setSavingPreset] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  const sceneRef = useRef<THREE.Scene | null>(null)
  const rigRef = useRef<StudioLightingRig | null>(null)
  const materialsRef = useRef<ArchitecturalMaterialPalette | null>(null)
  const roofGroupRef = useRef<THREE.Group | null>(null)
  const interiorLightRef = useRef<THREE.PointLight | null>(null)
  const shimmerRef = useRef(poolShimmer)
  shimmerRef.current = poolShimmer

  const handleSetup = useCallback(({ scene }: ThreeStageContext) => {
    sceneRef.current = scene
    const materials = createArchitecturalMaterials()
    materialsRef.current = materials

    const rig = createStudioLighting('golden', 20)
    rig.applyPreset('golden', scene)
    scene.add(rig.group)
    rigRef.current = rig

    scene.add(createArchitecturalGround({ size: 68, color: 0xdce3ec }))

    const house = new THREE.Group()
    house.name = 'modern-pavilion-structure'

    // Raised concrete plinth & terrace
    const plinth = createArchitecturalSlab({
      width: 13.5,
      depth: 8.6,
      thickness: 0.45,
      material: materials.concrete,
    })
    plinth.position.set(0, 0.225, 0)
    house.add(plinth)

    // Timber living deck
    const deck = createArchitecturalSlab({
      width: 9.2,
      depth: 6.4,
      thickness: 0.12,
      material: materials.warmTimber,
    })
    deck.position.set(-1.3, 0.51, 0)
    house.add(deck)

    // Reflecting pool recessed along the east terrace
    const poolBasin = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.25, 7.2),
      materials.darkSteel,
    )
    poolBasin.position.set(4.65, 0.34, 0)
    house.add(poolBasin)

    const waterSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 7.0, 12, 24),
      materials.water,
    )
    waterSurface.rotation.x = -Math.PI / 2
    waterSurface.position.set(4.65, 0.48, 0)
    house.add(waterSurface)

    // Structural rear plaster wall & hearth volume
    const rearWall = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 3.2, 0.35),
      materials.plaster,
    )
    rearWall.position.set(-1.3, 2.1, -3.1)
    rearWall.castShadow = true
    rearWall.receiveShadow = true
    house.add(rearWall)

    const coreVolume = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 3.2, 3.4),
      materials.concrete,
    )
    coreVolume.position.set(-4.3, 2.1, -1.2)
    coreVolume.castShadow = true
    coreVolume.receiveShadow = true
    house.add(coreVolume)

    // Glass curtain walls (reusable exported primitive!)
    const frontGlass = createGlassCurtainWall({
      width: 8.4,
      height: 3.1,
      bays: 4,
      materials,
    })
    frontGlass.position.set(-1.1, 0.55, 3.05)
    house.add(frontGlass)

    const eastGlass = createGlassCurtainWall({
      width: 5.8,
      height: 3.1,
      bays: 3,
      materials,
    })
    eastGlass.rotation.y = Math.PI / 2
    eastGlass.position.set(3.05, 0.55, 0.1)
    house.add(eastGlass)

    // Timber colonnade facade screen (reusable exported primitive!)
    const colonnade = createTimberColonnade({
      count: 9,
      spacing: 0.72,
      height: 3.15,
      material: materials.warmTimber,
    })
    colonnade.rotation.y = Math.PI / 2
    colonnade.position.set(-5.7, 0.52, 0.1)
    house.add(colonnade)

    // Interior furniture study (visible clearly in Roof Cutaway mode)
    const island = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.9, 1.1),
      materials.plaster,
    )
    island.position.set(-0.6, 1.0, -0.6)
    island.castShadow = true
    island.receiveShadow = true
    house.add(island)

    const loungeSofa = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.65, 1.05),
      materials.darkSteel,
    )
    loungeSofa.position.set(0.6, 0.88, 1.4)
    loungeSofa.castShadow = true
    house.add(loungeSofa)

    const pendant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.25, 20),
      materials.accentEmissive,
    )
    pendant.position.set(-0.6, 2.85, -0.6)
    house.add(pendant)

    const interiorLight = new THREE.PointLight(0xffcf87, 3.2, 12, 1.6)
    interiorLight.position.set(-0.6, 2.6, -0.6)
    house.add(interiorLight)
    interiorLightRef.current = interiorLight

    // Cantilevered roof assembly (toggleable cutaway)
    const roofGroup = new THREE.Group()
    const mainRoof = createArchitecturalSlab({
      width: 12.6,
      depth: 8.4,
      thickness: 0.36,
      material: materials.concrete,
    })
    mainRoof.position.set(-0.4, 3.86, 0.2)
    roofGroup.add(mainRoof)

    const soffit = createArchitecturalSlab({
      width: 11.8,
      depth: 7.6,
      thickness: 0.08,
      material: materials.warmTimber,
    })
    soffit.position.set(-0.4, 3.65, 0.2)
    roofGroup.add(soffit)

    house.add(roofGroup)
    roofGroupRef.current = roofGroup

    // Landscape cypress markers
    const treeMat = new THREE.MeshStandardMaterial({
      color: 0x3f6212,
      roughness: 0.9,
    })
    const treePositions: Array<[number, number, number]> = [
      [-8.2, 2.1, -4.4],
      [-7.1, 1.7, -5.2],
      [7.6, 2.3, -3.5],
    ]
    for (const [x, y, z] of treePositions) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.75, y * 2, 12), treeMat)
      cone.position.set(x, y, z)
      cone.castShadow = true
      house.add(cone)
    }

    scene.add(house)

    return {
      onFrame: (_delta: number, elapsed: number) => {
        if (shimmerRef.current) {
          waterSurface.position.y = 0.48 + Math.sin(elapsed * 2.2) * 0.014
        }
      },
      onDispose: () => {
        materials.dispose()
        treeMat.dispose()
      },
    }
  }, [])

  useEffect(() => {
    if (rigRef.current && sceneRef.current) {
      rigRef.current.applyPreset(lighting, sceneRef.current)
    }
    if (interiorLightRef.current) {
      interiorLightRef.current.intensity = lighting === 'night' ? 9.5 : 2.8
    }
  }, [lighting])

  useEffect(() => {
    if (roofGroupRef.current) {
      roofGroupRef.current.visible = !roofCutaway
    }
  }, [roofCutaway])

  useEffect(() => {
    materialsRef.current?.setWireframe(wireframe)
  }, [wireframe])

  function applyPreset(params: Record<string, string | number | boolean>) {
    if (
      params.lighting === 'morning' ||
      params.lighting === 'noon' ||
      params.lighting === 'golden' ||
      params.lighting === 'night'
    ) {
      setLighting(params.lighting)
    }
    if (typeof params.roofCutaway === 'boolean') {
      setRoofCutaway(params.roofCutaway)
    }
    if (typeof params.wireframe === 'boolean') {
      setWireframe(params.wireframe)
    }
    if (typeof params.poolShimmer === 'boolean') {
      setPoolShimmer(params.poolShimmer)
    }
  }

  async function handleSaveCurrentPreset() {
    const trimmed = presetName.trim()
    if (trimmed.length < 2) {
      setSaveMessage('Enter at least 2 characters for the preset name.')
      return
    }
    setSavingPreset(true)
    setSaveMessage(null)
    try {
      await onSavePreset({
        name: trimmed,
        author: 'Rio',
        params: { lighting, roofCutaway, wireframe, poolShimmer },
      })
      setPresetName('')
      setSaveMessage(`Saved "${trimmed}" via server function.`)
    } catch (error) {
      setSaveMessage(
        error instanceof Error ? error.message : 'Unable to save preset.',
      )
    } finally {
      setSavingPreset(false)
    }
  }

  return (
    <StageShell
      controlsLabel="Modern Pavilion architectural controls"
      stage={
        <ThreeStage
          cameraPosition={[12.5, 7.2, 13.5]}
          cameraTarget={[0, 1.8, 0]}
          ariaLabel="Interactive 3D modernist cantilevered pavilion architectural model"
          onSetup={handleSetup}
        />
      }
      overlay={
        <>
          <span className="rounded-md bg-slate-900/80 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur">
            Drag to orbit · Scroll to zoom
          </span>
          <span className="rounded-md bg-amber-500/90 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-950">
            Lighting: {lighting}
          </span>
        </>
      }
      controls={
        <>
          <ControlSection
            title="Environment & Lighting"
            description="Powered by ~/kits/three createStudioLighting"
          >
            <SegmentedControl
              legend="Time of day"
              options={LIGHTING_OPTIONS}
              value={lighting}
              onChange={setLighting}
            />
          </ControlSection>

          <ControlSection
            title="Architectural Inspection"
            description="Inspect interior volumes and structural mesh"
          >
            <ToggleControl
              label="Roof cutaway (interior plan)"
              checked={roofCutaway}
              onChange={setRoofCutaway}
            />
            <ToggleControl
              label="Structural wireframe"
              checked={wireframe}
              onChange={setWireframe}
            />
            <ToggleControl
              label="Reflecting pool shimmer"
              checked={poolShimmer}
              onChange={setPoolShimmer}
            />
          </ControlSection>

          <ControlSection
            title="Server Presets"
            description="Loaded on the server and persisted via POST server function"
          >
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

            <div className="flex gap-2 pt-1">
              <label htmlFor="pavilion-preset-name" className="sr-only">
                New preset name
              </label>
              <input
                id="pavilion-preset-name"
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Save view as preset…"
                className="min-h-9 flex-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-900"
              />
              <button
                type="button"
                disabled={savingPreset}
                onClick={handleSaveCurrentPreset}
                className="min-h-9 rounded-lg bg-teal-700 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {savingPreset ? 'Saving…' : 'Save'}
              </button>
            </div>
            {saveMessage && (
              <p role="status" aria-live="polite" className="text-xs text-teal-800">
                {saveMessage}
              </p>
            )}
          </ControlSection>
        </>
      }
    />
  )
}
