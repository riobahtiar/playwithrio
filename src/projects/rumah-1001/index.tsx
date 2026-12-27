import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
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
import type { CeilingFanAssembly } from './exports'
import type {
  AnimatedDoorHandle,
  AnimatedWindowHandle,
} from './geometry/architecturalDetails'
import {
  createMonsoonRainSystem,
  type MonsoonRainSystem,
} from './geometry/furnishingsAndMep'
import {
  buildSiteAndGroundFloor,
  createTropicalHouseMaterials,
  type AutomatedGateRig,
  type TropicalHouseMaterials,
} from './geometry/siteAndGroundFloor'
import { buildUpperFloors } from './geometry/upperFloors'

type FloorViewMode = 'all' | 'floor3' | 'floor2' | 'floor1'
type CameraPresetKey = 'exterior' | 'front' | 'backyard' | 'rooftop'
type HybridPowerMode = 'solar' | 'hybrid' | 'pln'

interface ZoneLightRig {
  all: THREE.PointLight[]
  floor2: THREE.PointLight
  floor3: THREE.PointLight
}

const INITIAL_CAMERA_POSITION: [number, number, number] = [28, 17.0, 36]
const INITIAL_CAMERA_TARGET: [number, number, number] = [0, 4.0, 2.0]

const FLOOR_OPTIONS: ReadonlyArray<{ value: FloorViewMode; label: string }> = [
  { value: 'all', label: 'All Floors' },
  { value: 'floor3', label: 'Level 3 + Rooftop' },
  { value: 'floor2', label: 'Level 2 (4 Beds)' },
  { value: 'floor1', label: 'Level 1 + Yard' },
]

const CAMERA_OPTIONS: ReadonlyArray<{ value: CameraPresetKey; label: string }> = [
  { value: 'exterior', label: 'Exterior' },
  { value: 'front', label: 'Gazebo & Carport' },
  { value: 'backyard', label: 'Badminton & Rear' },
  { value: 'rooftop', label: 'Rooftop & Solar' },
]

const LIGHTING_OPTIONS: ReadonlyArray<{ value: LightingPreset; label: string }> = [
  { value: 'morning', label: 'Morning' },
  { value: 'noon', label: 'Noon' },
  { value: 'golden', label: 'Golden' },
  { value: 'night', label: 'Night' },
]

const POWER_OPTIONS: ReadonlyArray<{ value: HybridPowerMode; label: string }> = [
  { value: 'solar', label: 'Solar + Battery' },
  { value: 'hybrid', label: 'Hybrid Auto' },
  { value: 'pln', label: 'PLN 7,700 VA' },
]

const CAMERA_TARGETS: Record<
  CameraPresetKey,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  exterior: { pos: INITIAL_CAMERA_POSITION, target: INITIAL_CAMERA_TARGET },
  front: { pos: [15.5, 8.2, 31.5], target: [1.5, 2.2, 14.5] },
  backyard: { pos: [-11.5, 16.5, -34.5], target: [-0.2, 1.5, -14.5] },
  rooftop: { pos: [16.5, 18.0, 14.0], target: [0, 9.2, 0.5] },
}

/**
 * Exact architectural area breakdown, High-SRI Cool-Roof specification,
 * 11.0 kWp Solar / PLN 7,700 VA + dedicated 7,700 VA EV Home Charging sizing,
 * 5,100 L water storage, flood resilience, and 10-zone Multi-Split Inverter AC
 * plan synchronized with the 24.0 m × 44.0 m (1,056 m²) 3D compound model.
 */
const ARCHITECTURAL_SPECS = {
  lotArea: '1,056.0 m² (24.0 × 44.0 m · +30 cm elevated above street)',
  totalBuilding:
    '599.4 m² built area (486.5 m² enclosed + 25.6 m² balcony + 87.3 m² weighted covered canopies · 32.6% coverage)',
  rooms: [
    {
      label: 'Level 1 Main House (Full Doors & Circulation)',
      detail:
        '185.6 m² — Covered Porch, Grand Double Main Door, Semi-Outdoor Guest Lounge, separated indoor Family TV Room (sliding divider + 4.2 m rear sliding glass patio door), En-Suite Guest Bedroom, Kitchen & Dining, Laundry with Rear Service Door to Covered Walkway, L1 Bath, and Ergonomic U-Shaped Switchback Stairs',
    },
    {
      label: 'Front Yard, Teak Gazebo & Parcel Drop Box',
      detail:
        'Full-length Splash-Proof Cool-Roof Carport to Automated Gate (~125 m² footprint, 3 cars incl. BYD Sealion 7 + 4 motorbikes) + open-access Teak Coffee Gazebo + continuous Covered Arrival Canopy from 1.38 m Motorbike Gate to Main Door + Through-the-Wall Anti-Theft Parcel Drop Box & Roadside Trash Enclosure',
    },
    {
      label: 'Spacious Backyard (~440 m²)',
      detail:
        'BWF Doubles Badminton Court (13.4 × 6.1 m, 3.4 m clear of house & 2.75 m clear of walkway) + continuous Rain-Safe Covered Walkway + Detached Staff Pavilion (20.4 m²), Minimalist Koi Pond with Waterfall & Hybrid Power House (20.0 m²)',
    },
    {
      label: 'Level 2 (4 En-Suite Bedrooms + Integrated Balcony)',
      detail:
        '173.6 m² + 25.6 m² flush-integrated stone balcony, 3 balcony doors (Master, Corridor, Bed 2), 8 framed room & bathroom doors, and continuous U-stairwell L1 → L2 → L3',
    },
    {
      label: 'Level 3 + L3 Toilet & Rooftop Garden',
      detail:
        '86.9 m² enclosed (Home Office, Storage, Home Gym, Stairwell Lobby with sliding glass exit, and L3 Toilet & Shower stacked over the wet plumbing shaft) + 90 m² Rooftop Garden & Lounge',
    },
  ],
  roofAndSolar: [
    'High-SRI Cool Roof: Light warm-grey hollow Twinwall uPVC (27–30% solar heat reduction) with ventilated ridge cap',
    'All-Electric Load (Induction Stove, Fridge, Washer/Dryer, Microwave, Dispenser, 10 AC units, 360° LED lighting): Busy daily load 5.5–7.5 kW (45–60 kWh/day), 100% simultaneous extreme peak ~15.5–17.5 kW',
    'Solar PV Array: 20 × 550 Wp = 11.0 kWp (~38–42 kWh/day, covering 70–85% of all-electric demand)',
    'Main Grid & Hybrid Storage: PLN 7,700 VA + 12 kW Hybrid Inverter + 25.6 kWh LiFePO4 Battery Rack (5 × 5.12 kWh) + UPS · >35% headroom during busy hours & ~30% spare on combined peak (~19 kW)',
    'EV Home Charging (BYD Sealion 7 82.56 kWh Ready): Separate new PLN Home Charging 7,700 VA sub-meter + 2 × 7.4 kW AC Type-2 Wallboxes in Carport (20→80% in ~7 h inside PLN 30% off-peak window 22:00–05:00 WIB, zero trip risk to house loads)',
  ],
  hvacAndUtilities: [
    'Multi-Split / VRF Inverter AC (typical simultaneous load ~2.6–3.5 kW, well within 11 kWp solar & PLN 7,700 VA)',
    '10 Indoor Units: Family 2 HP, Master 2 HP, 4 Bedrooms @1 HP, Office 1 HP, Gym 1.5 HP, Staff Room 0.75 HP, Power House 0.5 HP',
    'Outdoor AC Condensers: Concealed on rear service decks under cool-roof rain hoods',
    'Semi-Outdoor Guest Lounge & Gazebo: Natural cross-ventilation + overhead ceiling fan',
    '5,100 L Water Storage: 3,000 L Ground Water Tank + Dual FRP 1054 Filters & Transfer Pump (east Laundry utility) + 2 × 1,050 L Stainless 304 Rooftop Tanks + Inverter Booster aligned over wet plumbing shaft',
    '8-Hour Monsoon & 50 cm Street Flood Defense: Entire compound elevated +30 cm above public street (Carport +48 cm, L1 +60 cm, Power House +64 cm) with andesite retaining plinth, 1:7 entry ramps, EPDM Aluminum Flood Barriers at both gates, 6 × 4" downspouts (>30 L/s), 72 cm rain hoods, 2.1 m rear & 1.25 m L3 canopies + emergency rooftop scuppers, perimeter U-Ditch + 3 infiltration wells (Ø1.2 × 3 m), and UPS-backed sump pump + backflow valve',
  ],
} as const

/**
 * Creates a fixed set of 8 strategic compound-wide architectural zone lights
 * mounted permanently on `compoundGroup` so toggling floors or the perimeter
 * fence never triggers WebGL shader recompiles while keeping per-pixel GPU cost low.
 */
function createCompoundZoneLights(): ZoneLightRig {
  const specs: Array<{
    key: 'street' | 'carport' | 'l1' | 'l2' | 'l3' | 'sideL' | 'sideR' | 'backyard'
    color: number
    distance: number
    decay: number
    pos: [number, number, number]
  }> = [
    { key: 'street', color: 0xffd79b, distance: 34, decay: 1.3, pos: [0, 5.2, 20.8] },
    { key: 'carport', color: 0xffdfaa, distance: 26, decay: 1.35, pos: [-0.8, 3.3, 12.6] },
    { key: 'l1', color: 0xffcf87, distance: 22, decay: 1.4, pos: [0.0, 2.9, 0.2] },
    { key: 'l2', color: 0xffcf87, distance: 22, decay: 1.4, pos: [0.0, 6.5, 1.5] },
    { key: 'l3', color: 0xffdfaa, distance: 22, decay: 1.4, pos: [0.5, 10.1, 1.0] },
    { key: 'sideL', color: 0xffcf87, distance: 24, decay: 1.35, pos: [-9.6, 3.2, -3.5] },
    { key: 'sideR', color: 0xffcf87, distance: 24, decay: 1.35, pos: [9.6, 3.2, -3.5] },
    { key: 'backyard', color: 0xfffbeb, distance: 34, decay: 1.3, pos: [-0.8, 5.0, -15.5] },
  ]

  const all: THREE.PointLight[] = []
  let floor2!: THREE.PointLight
  let floor3!: THREE.PointLight

  for (const s of specs) {
    const light = new THREE.PointLight(s.color, 2.8, s.distance, s.decay)
    light.position.set(...s.pos)
    all.push(light)
    if (s.key === 'l2') floor2 = light
    if (s.key === 'l3') floor3 = light
  }

  return { all, floor2, floor3 }
}

function readBooleanParam(
  params: Record<string, string | number | boolean>,
  key: string,
  fallback: boolean,
): boolean {
  const val = params[key]
  return typeof val === 'boolean' ? val : fallback
}

/**
 * Rumah 1001 — Monsoon- and 50 cm flood-ready 3-story Indonesian
 * tropical-modern all-electric hybrid solar residence (1,056 m² +30 cm
 * elevated lot / 599 m² built area) featuring a public front street, High-SRI
 * cool roofs, automated sliding gate + 1.38 m motorbike gate, through-the-wall
 * parcel drop box, teak coffee gazebo, full-length EV-ready 3-car & 4-motorbike
 * carport (BYD Sealion 7 + PLN 7,700 VA EV Home Charging), separated guest &
 * family rooms, operable modern windows & curtains, BWF backyard badminton
 * court, minimalist koi pond, covered walkway to Staff & Hybrid Power House
 * pavilions, L3 toilet & rooftop garden, 11.0 kWp solar (PLN 7,700 VA),
 * 5,100 L water storage, and 10-zone inverter AC.
 */
export default function Rumah1001Project({
  stageHeader,
  presets,
  onSavePreset,
}: PlaygroundProjectProps) {
  const [floorMode, setFloorMode] = useState<FloorViewMode>('all')
  const [cameraView, setCameraView] = useState<CameraPresetKey>('exterior')
  const [lighting, setLighting] = useState<LightingPreset>('morning')
  const [powerMode, setPowerMode] = useState<HybridPowerMode>('hybrid')
  const [mainGateOpen, setMainGateOpen] = useState(false)
  const [pedestrianDoorOpen, setPedestrianDoorOpen] = useState(false)
  const [doorsOpen, setDoorsOpen] = useState(false)
  const [windowsOpen, setWindowsOpen] = useState(false)
  const [curtainsClosed, setCurtainsClosed] = useState(false)
  const [heavyRain, setHeavyRain] = useState(false)
  const [streetFlood50cm, setStreetFlood50cm] = useState(false)
  const [fanRunning, setFanRunning] = useState(true)
  const [showFence, setShowFence] = useState(true)
  const [wireframe, setWireframe] = useState(false)
  const [showSpecs, setShowSpecs] = useState(true)
  const [presetName, setPresetName] = useState('')
  const [savingPreset, setSavingPreset] = useState(false)
  const [saveFeedback, setSaveFeedback] = useState<{
    kind: 'success' | 'error'
    text: string
  } | null>(null)

  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const rigRef = useRef<StudioLightingRig | null>(null)
  const baseMatsRef = useRef<ArchitecturalMaterialPalette | null>(null)
  const tropicalMatsRef = useRef<TropicalHouseMaterials | null>(null)

  const fenceGroupRef = useRef<THREE.Group | null>(null)
  const floor2Ref = useRef<THREE.Group | null>(null)
  const floor3Ref = useRef<THREE.Group | null>(null)
  const roofSolarRef = useRef<THREE.Group | null>(null)
  const ceilingFanRef = useRef<CeilingFanAssembly | null>(null)
  const gateRigRef = useRef<AutomatedGateRig | null>(null)
  const windowsRef = useRef<AnimatedWindowHandle[]>([])
  const doorsRef = useRef<AnimatedDoorHandle[]>([])
  const rainSystemRef = useRef<MonsoonRainSystem | null>(null)
  const streetFloodRef = useRef<THREE.Mesh | null>(null)
  const floodDefenseRef = useRef<THREE.Group | null>(null)
  const zoneLightsRef = useRef<ZoneLightRig | null>(null)

  const fanRunningRef = useRef(fanRunning)
  fanRunningRef.current = fanRunning
  const mainGateOpenRef = useRef(mainGateOpen)
  mainGateOpenRef.current = mainGateOpen
  const pedDoorOpenRef = useRef(pedestrianDoorOpen)
  pedDoorOpenRef.current = pedestrianDoorOpen
  const doorsOpenRef = useRef(doorsOpen)
  doorsOpenRef.current = doorsOpen
  const windowsOpenRef = useRef(windowsOpen)
  windowsOpenRef.current = windowsOpen
  const curtainsClosedRef = useRef(curtainsClosed)
  curtainsClosedRef.current = curtainsClosed

  const cameraGoalRef = useRef<{
    pos: THREE.Vector3
    target: THREE.Vector3
  } | null>(null)

  const handleSetup = useCallback(
    ({ scene, camera, controls }: ThreeStageContext) => {
      sceneRef.current = scene
      cameraRef.current = camera
      controlsRef.current = controls

      const handleControlStart = () => {
        cameraGoalRef.current = null
      }
      if (controls) {
        controls.maxDistance = 78
        controls.minDistance = 6
        controls.addEventListener('start', handleControlStart)
      }

      const baseMats = createArchitecturalMaterials()
      baseMatsRef.current = baseMats
      const tropicalMats = createTropicalHouseMaterials(baseMats)
      tropicalMatsRef.current = tropicalMats

      const rig = createStudioLighting('morning', 38)
      rig.applyPreset('morning', scene)
      scene.fog = new THREE.Fog(0xeff6ff, 68, 175)
      scene.add(rig.group)
      rigRef.current = rig

      scene.add(
        createArchitecturalGround({
          size: 112,
          color: 0xdbe3ec,
          gridDivisions: 52,
        }),
      )

      const animatedWindows: AnimatedWindowHandle[] = []
      const animatedDoors: AnimatedDoorHandle[] = []

      const {
        streetGroup,
        siteGroup,
        fenceGroup,
        groundFloorGroup,
        floodDefenseGroup,
        streetFloodMesh,
        ceilingFan,
        koiPond,
        gateRig,
      } = buildSiteAndGroundFloor(tropicalMats, animatedWindows, animatedDoors)

      const { secondFloorGroup, thirdFloorGroup, roofAndSolarGroup } =
        buildUpperFloors(tropicalMats, animatedWindows, animatedDoors)

      // Initialize curtains to open state (`scale.x = 0.24`)
      for (const win of animatedWindows) {
        win.curtainLeft.scale.x = 0.24
        win.curtainRight.scale.x = 0.24
      }
      windowsRef.current = animatedWindows
      doorsRef.current = animatedDoors

      const rainSystem = createMonsoonRainSystem(1500)
      rainSystemRef.current = rainSystem
      streetFloodRef.current = streetFloodMesh
      floodDefenseRef.current = floodDefenseGroup

      // Elevate the entire compound inside the perimeter fence by +0.30 m (+30 cm) above the public road
      const compoundGroup = new THREE.Group()
      compoundGroup.name = 'rumah1001:elevated-compound'
      compoundGroup.position.y = 0.3
      compoundGroup.add(siteGroup)
      compoundGroup.add(fenceGroup)
      compoundGroup.add(groundFloorGroup)
      compoundGroup.add(floodDefenseGroup)
      compoundGroup.add(secondFloorGroup)
      compoundGroup.add(thirdFloorGroup)
      compoundGroup.add(roofAndSolarGroup)

      // Trim shadow-casting cost on tiny decorative sub-meshes (radius < 0.45 m)
      // while preserving crisp architectural shadows on walls, roofs, canopies, cars, and trees
      compoundGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.castShadow) {
          if (!obj.geometry.boundingSphere) {
            obj.geometry.computeBoundingSphere()
          }
          const radius = obj.geometry.boundingSphere?.radius ?? 0
          if (radius > 0 && radius < 0.45) {
            obj.castShadow = false
          }
        }
      })

      const zoneLights = createCompoundZoneLights()
      for (const light of zoneLights.all) {
        compoundGroup.add(light)
      }
      zoneLightsRef.current = zoneLights

      scene.add(streetGroup)
      scene.add(compoundGroup)
      scene.add(rainSystem.lines)

      fenceGroupRef.current = fenceGroup
      floor2Ref.current = secondFloorGroup
      floor3Ref.current = thirdFloorGroup
      roofSolarRef.current = roofAndSolarGroup
      ceilingFanRef.current = ceilingFan
      gateRigRef.current = gateRig

      return {
        onFrame: (delta: number, elapsed: number) => {
          if (fanRunningRef.current && ceilingFanRef.current) {
            ceilingFanRef.current.blades.rotation.y += delta * 5.2
          }
          koiPond.update(elapsed)

          // Smooth automated sliding gate & swinging pedestrian door
          const gates = gateRigRef.current
          if (gates) {
            const alpha = Math.min(1, delta * 3.8)
            gates.slidingLeafA.position.x = THREE.MathUtils.lerp(
              gates.slidingLeafA.position.x,
              mainGateOpenRef.current ? gates.openPosA : gates.closedPosA,
              alpha,
            )
            gates.slidingLeafB.position.x = THREE.MathUtils.lerp(
              gates.slidingLeafB.position.x,
              mainGateOpenRef.current ? gates.openPosB : gates.closedPosB,
              alpha,
            )
            gates.pedestrianDoorPivot.rotation.y = THREE.MathUtils.lerp(
              gates.pedestrianDoorPivot.rotation.y,
              pedDoorOpenRef.current ? -Math.PI * 0.48 : 0,
              Math.min(1, delta * 5.5),
            )
          }

          // Smooth modern window awning tilt & interior linen curtain draw
          const winAlpha = Math.min(1, delta * 5.0)
          const targetSashRot = windowsOpenRef.current ? -0.44 : 0
          const targetCurtainScale = curtainsClosedRef.current ? 1.0 : 0.24
          for (const win of windowsRef.current) {
            if (win.sashPivot) {
              win.sashPivot.rotation.x = THREE.MathUtils.lerp(
                win.sashPivot.rotation.x,
                targetSashRot,
                winAlpha,
              )
            }
            win.curtainLeft.scale.x = THREE.MathUtils.lerp(
              win.curtainLeft.scale.x,
              targetCurtainScale,
              winAlpha,
            )
            win.curtainRight.scale.x = THREE.MathUtils.lerp(
              win.curtainRight.scale.x,
              targetCurtainScale,
              winAlpha,
            )
          }

          // Smooth architectural entry, balcony, patio & interior room doors
          const doorAlpha = Math.min(1, delta * 5.2)
          for (const door of doorsRef.current) {
            const goalVal = doorsOpenRef.current ? door.openValue : door.closedValue
            if (door.kind === 'swing') {
              door.target.rotation.y = THREE.MathUtils.lerp(
                door.target.rotation.y,
                goalVal,
                doorAlpha,
              )
            } else {
              door.target.position.x = THREE.MathUtils.lerp(
                door.target.position.x,
                goalVal,
                doorAlpha,
              )
            }
          }

          rainSystemRef.current?.update(delta)

          const goal = cameraGoalRef.current
          if (goal && cameraRef.current && controlsRef.current) {
            const alpha = Math.min(1, delta * 5.5)
            cameraRef.current.position.lerp(goal.pos, alpha)
            controlsRef.current.target.lerp(goal.target, alpha)
            if (
              cameraRef.current.position.distanceTo(goal.pos) < 0.08 &&
              controlsRef.current.target.distanceTo(goal.target) < 0.08
            ) {
              cameraGoalRef.current = null
            }
          }
        },
        onDispose: () => {
          controls?.removeEventListener('start', handleControlStart)
          koiPond.dispose()
          rainSystem.dispose()
          tropicalMats.dispose()
          baseMats.dispose()
        },
      }
    },
    [],
  )

  useEffect(() => {
    if (floor2Ref.current) {
      floor2Ref.current.visible = floorMode !== 'floor1'
    }
    if (floor3Ref.current) {
      floor3Ref.current.visible = floorMode === 'all' || floorMode === 'floor3'
    }
    if (roofSolarRef.current) {
      roofSolarRef.current.visible = floorMode === 'all'
    }
  }, [floorMode])

  useEffect(() => {
    if (fenceGroupRef.current) {
      fenceGroupRef.current.visible = showFence
    }
  }, [showFence])

  useEffect(() => {
    if (streetFloodRef.current) {
      streetFloodRef.current.visible = streetFlood50cm
    }
    if (floodDefenseRef.current) {
      floodDefenseRef.current.visible = streetFlood50cm
    }
  }, [streetFlood50cm])

  useEffect(() => {
    const rig = rigRef.current
    const scene = sceneRef.current
    if (rig && scene) {
      rig.applyPreset(lighting, scene)
      if (heavyRain) {
        const stormColor = lighting === 'night' ? 0x090f1c : 0x64748b
        scene.background = new THREE.Color(stormColor)
        scene.fog = new THREE.Fog(stormColor, 42, 132)
        rig.sunLight.intensity *= 0.45
      } else if (scene.fog instanceof THREE.Fog) {
        // Keep the 24 × 44 m compound clearly legible even at max zoom-out
        scene.fog.near = 68
        scene.fog.far = 175
      }
    }
    if (rainSystemRef.current) {
      rainSystemRef.current.lines.visible = heavyRain
    }

    const baseLightIntensity =
      lighting === 'night'
        ? 11.5
        : lighting === 'golden' || heavyRain
          ? 7.2
          : 2.6

    const zoneLights = zoneLightsRef.current
    if (zoneLights) {
      for (const light of zoneLights.all) {
        light.intensity = baseLightIntensity
      }
      // Modulate upper-floor zone light intensity (never `.visible`) to avoid WebGL shader recompiles
      if (floorMode === 'floor1') {
        zoneLights.floor2.intensity = 0
        zoneLights.floor3.intensity = 0
      } else if (floorMode === 'floor2') {
        zoneLights.floor3.intensity = 0
      }
    }

    if (tropicalMatsRef.current) {
      tropicalMatsRef.current.sconceGlow.emissiveIntensity =
        lighting === 'night'
          ? 3.4
          : lighting === 'golden' || heavyRain
            ? 2.2
            : 1.25
    }
  }, [lighting, heavyRain, floorMode])

  useEffect(() => {
    baseMatsRef.current?.setWireframe(wireframe)
    tropicalMatsRef.current?.setWireframe(wireframe)
  }, [wireframe])

  useEffect(() => {
    const mats = tropicalMatsRef.current
    if (!mats) return
    if (powerMode === 'solar') {
      mats.solarLed.emissiveIntensity = 2.0
      mats.plnLed.emissiveIntensity = 0.08
    } else if (powerMode === 'hybrid') {
      mats.solarLed.emissiveIntensity = 1.6
      mats.plnLed.emissiveIntensity = 1.0
    } else {
      mats.solarLed.emissiveIntensity = 0.12
      mats.plnLed.emissiveIntensity = 2.0
    }
  }, [powerMode])

  function handleCameraChange(next: CameraPresetKey) {
    setCameraView(next)
    const cfg = CAMERA_TARGETS[next]
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...cfg.pos),
      target: new THREE.Vector3(...cfg.target),
    }
  }

  function applyPreset(params: Record<string, string | number | boolean>) {
    if (
      params.floorMode === 'all' ||
      params.floorMode === 'floor3' ||
      params.floorMode === 'floor2' ||
      params.floorMode === 'floor1'
    ) {
      setFloorMode(params.floorMode)
    } else {
      setFloorMode('all')
    }

    const hasCustomCamera =
      typeof params.camPosX === 'number' &&
      typeof params.camPosY === 'number' &&
      typeof params.camPosZ === 'number' &&
      typeof params.camTargetX === 'number' &&
      typeof params.camTargetY === 'number' &&
      typeof params.camTargetZ === 'number'

    if (
      params.cameraView === 'exterior' ||
      params.cameraView === 'front' ||
      params.cameraView === 'backyard' ||
      params.cameraView === 'rooftop'
    ) {
      setCameraView(params.cameraView)
      if (!hasCustomCamera) {
        const cfg = CAMERA_TARGETS[params.cameraView]
        cameraGoalRef.current = {
          pos: new THREE.Vector3(...cfg.pos),
          target: new THREE.Vector3(...cfg.target),
        }
      }
    }

    if (hasCustomCamera) {
      cameraGoalRef.current = {
        pos: new THREE.Vector3(
          params.camPosX as number,
          params.camPosY as number,
          params.camPosZ as number,
        ),
        target: new THREE.Vector3(
          params.camTargetX as number,
          params.camTargetY as number,
          params.camTargetZ as number,
        ),
      }
    }

    if (
      params.lighting === 'morning' ||
      params.lighting === 'noon' ||
      params.lighting === 'golden' ||
      params.lighting === 'night'
    ) {
      setLighting(params.lighting)
    } else {
      setLighting('morning')
    }

    if (
      params.powerMode === 'solar' ||
      params.powerMode === 'hybrid' ||
      params.powerMode === 'pln'
    ) {
      setPowerMode(params.powerMode)
    } else {
      setPowerMode('hybrid')
    }

    // Reset unspecified toggles cleanly so applying a sunny preset clears storms/floods
    setShowFence(readBooleanParam(params, 'showFence', true))
    setFanRunning(readBooleanParam(params, 'fanRunning', true))
    setMainGateOpen(readBooleanParam(params, 'mainGateOpen', false))
    setPedestrianDoorOpen(readBooleanParam(params, 'pedestrianDoorOpen', false))
    setDoorsOpen(readBooleanParam(params, 'doorsOpen', false))
    setWindowsOpen(readBooleanParam(params, 'windowsOpen', false))
    setCurtainsClosed(readBooleanParam(params, 'curtainsClosed', false))
    setHeavyRain(readBooleanParam(params, 'heavyRain', false))
    setStreetFlood50cm(readBooleanParam(params, 'streetFlood50cm', false))
    setWireframe(readBooleanParam(params, 'wireframe', false))
  }

  async function handleSaveCurrentPreset() {
    const trimmed = presetName.trim()
    if (trimmed.length < 2) {
      setSaveFeedback({
        kind: 'error',
        text: 'Enter at least 2 characters for the preset name.',
      })
      return
    }
    setSavingPreset(true)
    setSaveFeedback(null)

    const camPos = cameraRef.current?.position
    const camTarget = controlsRef.current?.target
    const round2 = (n: number) => Math.round(n * 100) / 100

    const params: Record<string, string | number | boolean> = {
      floorMode,
      cameraView,
      lighting,
      powerMode,
      showFence,
      mainGateOpen,
      pedestrianDoorOpen,
      doorsOpen,
      windowsOpen,
      curtainsClosed,
      heavyRain,
      streetFlood50cm,
      fanRunning,
      wireframe,
      ...(camPos && camTarget
        ? {
            camPosX: round2(camPos.x),
            camPosY: round2(camPos.y),
            camPosZ: round2(camPos.z),
            camTargetX: round2(camTarget.x),
            camTargetY: round2(camTarget.y),
            camTargetZ: round2(camTarget.z),
          }
        : {}),
    }

    try {
      await onSavePreset({
        name: trimmed,
        author: 'Rio',
        params,
      })
      setPresetName('')
      setSaveFeedback({ kind: 'success', text: `Saved: "${trimmed}".` })
    } catch (error) {
      setSaveFeedback({
        kind: 'error',
        text:
          error instanceof Error ? error.message : 'Failed to save preset.',
      })
    } finally {
      setSavingPreset(false)
    }
  }

  const liveSolarKw =
    lighting === 'night'
      ? '0.0 kW'
      : heavyRain
        ? '1.8 kW'
        : lighting === 'noon'
          ? '9.3 kW'
          : lighting === 'morning'
            ? '7.1 kW'
            : '4.2 kW'

  const powerBadgeLabel =
    powerMode === 'solar'
      ? `PV ${liveSolarKw} / 11.0 kWp · 25.6 kWh Battery`
      : powerMode === 'hybrid'
        ? `Hybrid 12 kW · PV ${liveSolarKw} + UPS + PLN 7,700 VA`
        : 'PLN 7,700 VA Active · 25.6 kWh UPS Standby'

  return (
    <StageShell
      header={stageHeader}
      controlsLabel="Rumah 1001 architectural controls"
      stage={
        <ThreeStage
          cameraPosition={INITIAL_CAMERA_POSITION}
          cameraTarget={INITIAL_CAMERA_TARGET}
          fov={44}
          ariaLabel="Interactive 3D architectural model of Rumah 1001, a +30 cm flood-elevated three-story Indonesian tropical-modern hybrid solar residence with public front street, automated sliding gate, teak coffee gazebo, EV-ready carport with BYD Sealion 7, backyard badminton court, minimalist koi pond, covered rear walkway, operable modern windows and curtains, 11.0 kWp solar array, 5,100 L water storage, and 10-zone inverter AC"
          onSetup={handleSetup}
        />
      }
      overlay={
        <>
          <span className="rounded-md bg-slate-950/85 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur">
            Lot 1,056 m² · Built 599 m² · Cool Roof
          </span>
          <span className="rounded-md bg-emerald-800/95 px-2.5 py-1 font-mono text-[11px] font-medium text-white backdrop-blur">
            {powerBadgeLabel}
          </span>
          {heavyRain && (
            <span className="rounded-md bg-sky-800/95 px-2.5 py-1 font-mono text-[11px] font-medium text-white backdrop-blur">
              Heavy Monsoon · Rain-Splash Shelters Active
            </span>
          )}
          {streetFlood50cm && (
            <span className="rounded-md bg-amber-800/95 px-2.5 py-1 font-mono text-[11px] font-medium text-white backdrop-blur">
              50 cm Street Flood · +30 cm Elevation &amp; Flood Barriers Active
            </span>
          )}
        </>
      }
      controls={
        <>
          <ControlSection
            title="Gates, Doors, Windows & Weather"
            description="Operate automated gates, doors, awning windows, linen curtains & extreme weather"
          >
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                aria-pressed={mainGateOpen}
                onClick={() => setMainGateOpen((open) => !open)}
                className={`min-h-9 rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                  mainGateOpen
                    ? 'border-teal-700 bg-teal-50 text-teal-900'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {mainGateOpen ? 'Close Main Gate' : 'Open Main Gate'}
              </button>
              <button
                type="button"
                aria-pressed={pedestrianDoorOpen}
                onClick={() => setPedestrianDoorOpen((open) => !open)}
                className={`min-h-9 rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                  pedestrianDoorOpen
                    ? 'border-teal-700 bg-teal-50 text-teal-900'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {pedestrianDoorOpen ? 'Close Side Gate' : 'Open Side Gate'}
              </button>
              <button
                type="button"
                aria-pressed={doorsOpen}
                onClick={() => setDoorsOpen((open) => !open)}
                className={`col-span-2 min-h-9 rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                  doorsOpen
                    ? 'border-teal-700 bg-teal-50 text-teal-900'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {doorsOpen
                  ? 'Close All House & Balcony Doors'
                  : 'Open All House & Balcony Doors'}
              </button>
              <button
                type="button"
                aria-pressed={windowsOpen}
                onClick={() => setWindowsOpen((open) => !open)}
                className={`min-h-9 rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                  windowsOpen
                    ? 'border-teal-700 bg-teal-50 text-teal-900'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {windowsOpen ? 'Close Windows' : 'Open Windows'}
              </button>
              <button
                type="button"
                aria-pressed={curtainsClosed}
                onClick={() => setCurtainsClosed((closed) => !closed)}
                className={`min-h-9 rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                  curtainsClosed
                    ? 'border-teal-700 bg-teal-50 text-teal-900'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {curtainsClosed ? 'Open Curtains' : 'Close Curtains'}
              </button>
            </div>
            <ToggleControl
              label="Indonesian heavy monsoon rain"
              checked={heavyRain}
              onChange={setHeavyRain}
            />
            <ToggleControl
              label="50 cm street flood (+ Flood Barriers)"
              checked={streetFlood50cm}
              onChange={setStreetFlood50cm}
            />
          </ControlSection>

          <ControlSection
            title="Floor Cutaway & Camera Views"
            description="Slice upper stories to inspect floor plans; click any camera to re-center"
          >
            <SegmentedControl
              legend="Floor Level"
              options={FLOOR_OPTIONS}
              value={floorMode}
              onChange={setFloorMode}
            />
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium text-slate-700">
                Camera View
              </legend>
              <div className="grid grid-cols-2 gap-1.5">
                {CAMERA_OPTIONS.map((opt) => {
                  const active = cameraView === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleCameraChange(opt.value)}
                      className={`min-h-9 rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-teal-700 bg-teal-700 text-white'
                          : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </ControlSection>

          <ControlSection title="Lighting & Hybrid Power">
            <SegmentedControl
              legend="Time of Day"
              options={LIGHTING_OPTIONS}
              value={lighting}
              onChange={setLighting}
            />
            <SegmentedControl
              legend="Power Mode (PLN 7,700 VA + 12 kW Hybrid)"
              options={POWER_OPTIONS}
              value={powerMode}
              onChange={setPowerMode}
            />
          </ControlSection>

          <ControlSection title="Details & Display">
            <ToggleControl
              label="Semi-outdoor guest ceiling fan"
              checked={fanRunning}
              onChange={setFanRunning}
            />
            <ToggleControl
              label="Show perimeter fence"
              checked={showFence}
              onChange={setShowFence}
            />
            <ToggleControl
              label="Structural wireframe"
              checked={wireframe}
              onChange={setWireframe}
            />
          </ControlSection>

          <ControlSection
            title="Area, Solar, EV, Water & HVAC Specs"
            description="Synchronized architectural and MEP specifications"
          >
            <button
              type="button"
              onClick={() => setShowSpecs((s) => !s)}
              aria-expanded={showSpecs}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-left text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              {showSpecs ? '▾ Hide Specifications' : '▸ Show Area, Solar & HVAC Specs'}
            </button>

            {showSpecs && (
              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-[11px] leading-relaxed text-slate-700">
                <div>
                  <p className="font-semibold text-slate-900">
                    Lot &amp; Building Area
                  </p>
                  <p>Lot Area: {ARCHITECTURAL_SPECS.lotArea}</p>
                  <p>Floor Area: {ARCHITECTURAL_SPECS.totalBuilding}</p>
                  <ul className="mt-1 space-y-0.5 text-slate-600">
                    {ARCHITECTURAL_SPECS.rooms.map((item) => (
                      <li key={item.label}>
                        <strong>{item.label}:</strong> {item.detail}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-200 pt-2">
                  <p className="font-semibold text-slate-900">
                    Cool Roof, 11 kWp Solar &amp; EV Charging
                  </p>
                  <ul className="mt-1 space-y-0.5 text-slate-600">
                    {ARCHITECTURAL_SPECS.roofAndSolar.map((line) => (
                      <li key={line}>• {line}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-200 pt-2">
                  <p className="font-semibold text-slate-900">
                    HVAC, 5,100 L Water &amp; Flood Resilience
                  </p>
                  <ul className="mt-1 space-y-0.5 text-slate-600">
                    {ARCHITECTURAL_SPECS.hvacAndUtilities.map((line) => (
                      <li key={line}>• {line}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </ControlSection>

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

            <div className="flex gap-2 pt-1">
              <label htmlFor="rumah1001-preset-name" className="sr-only">
                New preset name
              </label>
              <input
                id="rumah1001-preset-name"
                type="text"
                maxLength={60}
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Save current view…"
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
            {saveFeedback && (
              <p
                role="status"
                aria-live="polite"
                className={`text-xs ${
                  saveFeedback.kind === 'error'
                    ? 'text-rose-700'
                    : 'text-teal-800'
                }`}
              >
                {saveFeedback.text}
              </p>
            )}
          </ControlSection>
        </>
      }
    />
  )
}
