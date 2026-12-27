import * as THREE from 'three'
import type { ArchitecturalMaterialPalette } from '~/kits/three'
import { createArchitecturalSlab } from '~/projects/modern-pavilion/exports'
import {
  createBydSealion7,
  createCeilingFan,
  createRosterWall,
  createStylizedCar,
  createStylizedMotorbike,
  type CeilingFanAssembly,
} from '../exports'
import {
  createBadmintonCourt,
  createCeilingDownlight,
  createCourtFloodlightPole,
  createDetailedTropicalTree,
  createGardenBollardLamp,
  createModernDoor,
  createModernPendantLamp,
  createRainBaffleLouvers,
  createRainDownspout,
  createSlidingGlassDoor,
  createSlopedTropicalRoof,
  createSwitchbackStaircase,
  createTropicalPalm,
  createWallSconce,
  createWallWithOpenings,
  type AnimatedDoorHandle,
  type AnimatedWindowHandle,
} from './architecturalDetails'
import {
  createBuiltInParcelDropBox,
  createDetailedDiningSet,
  createDetailedKitchen,
  createDetailedLaundry,
  createDetailedSofa,
  createEvWallboxCharger,
  createFenceClimbingVines,
  createFloorLamp,
  createFrontGazebo,
  createFrontTrashBinEnclosure,
  createGroundWaterStation,
  createIndoorAcUnit,
  createIndoorPlant,
  createMinimalistKoiPond,
  createOutdoorAcDeck,
  createPublicFrontRoad,
  type AnimatedKoiPond,
} from './furnishingsAndMep'
import { createRumah1001Textures, type Rumah1001TextureSet } from './textures'

/**
 * Extended tropical Indonesian material set with procedural textures including
 * High-SRI Cool-Roof Twinwall uPVC, linen curtains, and official badminton court.
 */
export interface TropicalHouseMaterials {
  base: ArchitecturalMaterialPalette
  textures: Rumah1001TextureSet
  plasterTextured: THREE.MeshStandardMaterial
  terracotta: THREE.MeshStandardMaterial
  andesite: THREE.MeshStandardMaterial
  woodPlank: THREE.MeshStandardMaterial
  coolRoof: THREE.MeshStandardMaterial
  windowGlass: THREE.MeshPhysicalMaterial
  curtainLinen: THREE.MeshStandardMaterial
  courtSurface: THREE.MeshStandardMaterial
  netMesh: THREE.MeshStandardMaterial
  lawn: THREE.MeshStandardMaterial
  paver: THREE.MeshStandardMaterial
  grateSteel: THREE.MeshStandardMaterial
  foliage: THREE.MeshStandardMaterial
  foliageLight: THREE.MeshStandardMaterial
  fabricSoft: THREE.MeshStandardMaterial
  fabricDark: THREE.MeshStandardMaterial
  ceramicWhite: THREE.MeshStandardMaterial
  screenGlow: THREE.MeshStandardMaterial
  sconceGlow: THREE.MeshStandardMaterial
  solarLed: THREE.MeshStandardMaterial
  plnLed: THREE.MeshStandardMaterial
  plaqueMat: THREE.MeshStandardMaterial
  parcelLabelMat: THREE.MeshStandardMaterial
  asphaltRoadMat: THREE.MeshStandardMaterial
  /** Toggles wireframe rendering across solid tropical architectural materials. */
  setWireframe: (enabled: boolean) => void
  dispose: () => void
}

/**
 * Instantiates textured tropical Indonesian architectural materials for Rumah 1001.
 */
export function createTropicalHouseMaterials(
  base: ArchitecturalMaterialPalette,
): TropicalHouseMaterials {
  const textures = createRumah1001Textures()

  const plasterTextured = new THREE.MeshStandardMaterial({
    color: 0xf7f4ee,
    map: textures.plasterWall,
    roughness: 0.9,
    metalness: 0.02,
  })
  const terracotta = new THREE.MeshStandardMaterial({
    color: 0xc26d48,
    roughness: 0.82,
    metalness: 0.02,
  })
  const andesite = new THREE.MeshStandardMaterial({
    color: 0xd6d3d1,
    map: textures.andesiteStone,
    roughness: 0.88,
    metalness: 0.06,
  })
  const woodPlank = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.woodPlank,
    roughness: 0.65,
    metalness: 0.05,
  })
  // High-SRI light warm-grey Twinwall uPVC Cool Roof (reflects equatorial heat!)
  const coolRoof = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    map: textures.coolRibbedRoof,
    roughness: 0.52,
    metalness: 0.14,
  })
  // Crystal-clear modern architectural window glass (interior clearly visible when curtains open!)
  const windowGlass = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.24,
    roughness: 0.04,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  const curtainLinen = new THREE.MeshStandardMaterial({
    color: 0xe6ded0,
    map: textures.curtainLinen,
    roughness: 0.94,
    transparent: false,
    side: THREE.DoubleSide,
  })
  const courtSurface = new THREE.MeshStandardMaterial({
    map: textures.badmintonCourt,
    roughness: 0.88,
    metalness: 0.02,
  })
  const netMesh = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  })
  const lawn = new THREE.MeshStandardMaterial({
    color: 0x457438,
    roughness: 0.96,
    metalness: 0.0,
  })
  const paver = new THREE.MeshStandardMaterial({
    color: 0xe7e5e4,
    map: textures.pavingBlock,
    roughness: 0.92,
    metalness: 0.03,
  })
  const grateSteel = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.42,
    metalness: 0.78,
  })
  const foliage = new THREE.MeshStandardMaterial({
    color: 0x2a6536,
    roughness: 0.86,
  })
  const foliageLight = new THREE.MeshStandardMaterial({
    color: 0x438246,
    roughness: 0.84,
  })
  const fabricSoft = new THREE.MeshStandardMaterial({
    color: 0xe7e5e4,
    roughness: 0.92,
  })
  const fabricDark = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.88,
  })
  const ceramicWhite = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.05,
  })
  const screenGlow = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  })
  const sconceGlow = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.1,
    roughness: 0.3,
  })
  const solarLed = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 1.5,
  })
  const plnLed = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.5,
  })
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: textures.plaque1001,
    emissive: 0x292524,
    emissiveIntensity: 0.35,
    roughness: 0.35,
    metalness: 0.3,
  })
  const parcelLabelMat = new THREE.MeshStandardMaterial({
    map: textures.parcelLabel,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.4,
    roughness: 0.35,
    metalness: 0.25,
  })
  const asphaltRoadMat = new THREE.MeshStandardMaterial({
    map: textures.asphaltRoad,
    roughness: 0.9,
    metalness: 0.02,
  })

  const extras: THREE.Material[] = [
    plasterTextured,
    terracotta,
    andesite,
    woodPlank,
    coolRoof,
    windowGlass,
    curtainLinen,
    courtSurface,
    netMesh,
    lawn,
    paver,
    grateSteel,
    foliage,
    foliageLight,
    fabricSoft,
    fabricDark,
    ceramicWhite,
    screenGlow,
    sconceGlow,
    solarLed,
    plnLed,
    plaqueMat,
    parcelLabelMat,
    asphaltRoadMat,
  ]

  const wireframeTargets: THREE.MeshStandardMaterial[] = [
    plasterTextured,
    terracotta,
    andesite,
    woodPlank,
    coolRoof,
    curtainLinen,
    courtSurface,
    lawn,
    paver,
    grateSteel,
    foliage,
    foliageLight,
    fabricSoft,
    fabricDark,
    ceramicWhite,
    asphaltRoadMat,
  ]

  return {
    base,
    textures,
    plasterTextured,
    terracotta,
    andesite,
    woodPlank,
    coolRoof,
    windowGlass,
    curtainLinen,
    courtSurface,
    netMesh,
    lawn,
    paver,
    grateSteel,
    foliage,
    foliageLight,
    fabricSoft,
    fabricDark,
    ceramicWhite,
    screenGlow,
    sconceGlow,
    solarLed,
    plnLed,
    plaqueMat,
    parcelLabelMat,
    asphaltRoadMat,
    setWireframe(enabled: boolean) {
      for (const m of wireframeTargets) {
        m.wireframe = enabled
      }
    },
    dispose() {
      for (const m of extras) m.dispose()
      textures.dispose()
    },
  }
}

/**
 * Helper creating a detailed Indonesian bedroom furnishing set (slatted
 * headboard, layered duvet, pillows + bolster `guling`, nightstands with
 * bedside lamps, and woven area rug).
 */
export function createBedroomFurnishing(
  mats: TropicalHouseMaterials,
  bedW = 1.8,
  bedL = 2.1,
  bedColor = 0x0f766e,
): THREE.Group {
  const group = new THREE.Group()
  const blanketMat = new THREE.MeshStandardMaterial({
    color: bedColor,
    roughness: 0.85,
  })

  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(bedW + 1.15, 0.025, bedL + 0.95),
    mats.fabricSoft,
  )
  rug.position.y = 0.012
  rug.receiveShadow = true
  group.add(rug)

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(bedW + 0.14, 0.28, bedL + 0.12),
    mats.woodPlank,
  )
  frame.position.y = 0.14
  frame.castShadow = true
  group.add(frame)

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(bedW, 0.22, bedL),
    mats.fabricSoft,
  )
  mattress.position.y = 0.36
  mattress.castShadow = true
  group.add(mattress)

  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(bedW + 0.03, 0.085, bedL * 0.62),
    blanketMat,
  )
  blanket.position.set(0, 0.45, bedL * 0.18)
  group.add(blanket)

  for (const px of [-bedW * 0.24, bedW * 0.24]) {
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(bedW * 0.34, 0.12, 0.38),
      mats.ceramicWhite,
    )
    pillow.position.set(px, 0.51, -bedL * 0.34)
    group.add(pillow)
  }

  // Indonesian bolster pillow (`guling`)
  const bolster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.72, 10),
    mats.ceramicWhite,
  )
  bolster.rotation.x = Math.PI / 2
  bolster.position.set(0, 0.53, 0.05)
  group.add(bolster)

  const headboard = new THREE.Mesh(
    new THREE.BoxGeometry(bedW + 0.95, 1.12, 0.12),
    mats.woodPlank,
  )
  headboard.position.set(0, 0.56, -bedL * 0.52)
  group.add(headboard)

  for (const nx of [-(bedW / 2 + 0.36), bedW / 2 + 0.36]) {
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.48, 0.42),
      mats.base.warmTimber,
    )
    table.position.set(nx, 0.24, -bedL * 0.36)
    group.add(table)

    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.11, 0.22, 10),
      mats.sconceGlow,
    )
    lamp.position.set(nx, 0.59, -bedL * 0.36)
    group.add(lamp)
  }

  return group
}

/**
 * Helper creating a detailed en-suite bathroom (vanity, backlit mirror,
 * toilet, glass shower cubicle with chrome rain column, optional soaking tub).
 */
export function createBathroomFixtures(
  mats: TropicalHouseMaterials,
  withTub = false,
): THREE.Group {
  const bath = new THREE.Group()

  const vanity = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.78, 0.48),
    mats.woodPlank,
  )
  vanity.position.set(-0.55, 0.39, -0.62)
  bath.add(vanity)

  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.14, 0.12, 14),
    mats.ceramicWhite,
  )
  basin.position.set(-0.55, 0.84, -0.62)
  bath.add(basin)

  const mirror = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.72, 0.04),
    mats.base.glass,
  )
  mirror.position.set(-0.55, 1.48, -0.82)
  bath.add(mirror)

  const toiletBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.42, 0.58),
    mats.ceramicWhite,
  )
  toiletBase.position.set(0.45, 0.21, -0.58)
  bath.add(toiletBase)

  const tank = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.42, 0.18),
    mats.ceramicWhite,
  )
  tank.position.set(0.45, 0.62, -0.78)
  bath.add(tank)

  const showerGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 2.05, 0.92),
    mats.base.glass,
  )
  showerGlass.position.set(0.12, 1.03, 0.38)
  bath.add(showerGlass)

  const showerColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 1.85, 8),
    mats.ceramicWhite,
  )
  showerColumn.position.set(0.55, 1.15, 0.68)
  bath.add(showerColumn)

  if (withTub) {
    const tub = new THREE.Mesh(
      new THREE.BoxGeometry(1.68, 0.54, 0.8),
      mats.ceramicWhite,
    )
    tub.position.set(-0.42, 0.27, 0.52)
    tub.castShadow = true
    bath.add(tub)
  }

  return bath
}

/**
 * Helper creating a solid box wall resting cleanly on `y = 0` inside its parent floor.
 */
export function makeWall(
  w: number,
  h: number,
  d: number,
  x: number,
  z: number,
  mat: THREE.Material,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
  mesh.position.set(x, h / 2, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

/**
 * Handles for animating the automated telescopic car gate and motorbike-wide pedestrian gate.
 */
export interface AutomatedGateRig {
  slidingLeafA: THREE.Group
  slidingLeafB: THREE.Group
  closedPosA: number
  closedPosB: number
  openPosA: number
  openPosB: number
  pedestrianDoorPivot: THREE.Group
}

/**
 * Scene groups and interactive handles returned by {@link buildSiteAndGroundFloor}.
 */
export interface SiteAndGroundFloorResult {
  streetGroup: THREE.Group
  siteGroup: THREE.Group
  fenceGroup: THREE.Group
  groundFloorGroup: THREE.Group
  floodDefenseGroup: THREE.Group
  streetFloodMesh: THREE.Mesh
  ceilingFan: CeilingFanAssembly
  koiPond: AnimatedKoiPond
  gateRig: AutomatedGateRig
}

/**
 * Builds the 24.0 m × 44.0 m (1,056 m²) +30 cm flood-elevated Rumah 1001 lot:
 * - Two-lane public front asphalt street, sidewalk, ramps, streetlights & roadside trash enclosure
 * - Solid perimeter fence with Lee Kwan Yew vines, automated telescopic sliding gate,
 *   1.38 m motorbike-wide pedestrian gate, through-the-wall parcel drop box & `1001` plaque
 * - Full-length anti-tampias 3-car & 4-motorbike EV carport (BYD Sealion 7 + 2 × 7.4 kW Wallboxes)
 * - Open-access solid teak Coffee Gazebo with overlapping rain canopy into the Front Porch
 * - Ground Floor (L1) separating Semi-Outdoor Guest Lounge from private indoor TV Family Room
 * - Spacious backyard with BWF Doubles Badminton Court (13.4 m × 6.1 m) & 4 LED floodlight poles
 * - Continuous Covered Rain-Safe Walkway linking Rear Laundry Service Door to BOTH the
 *   detached ART Pavilion, Minimalist Koi Pond, and Hybrid Power House (12 kW + 25.6 kWh)
 */
export function buildSiteAndGroundFloor(
  mats: TropicalHouseMaterials,
  animatedWindows: AnimatedWindowHandle[],
  animatedDoors: AnimatedDoorHandle[],
): SiteAndGroundFloorResult {
  const streetGroup = new THREE.Group()
  streetGroup.name = 'rumah1001:public-street'

  const siteGroup = new THREE.Group()
  siteGroup.name = 'rumah1001:site'

  const fenceGroup = new THREE.Group()
  fenceGroup.name = 'rumah1001:perimeter-fence'

  const groundFloorGroup = new THREE.Group()
  groundFloorGroup.name = 'rumah1001:floor-1'

  const floodDefenseGroup = new THREE.Group()
  floodDefenseGroup.name = 'rumah1001:flood-barriers'
  floodDefenseGroup.visible = false

  // --- 1. ELEVATED (+30 cm) LOT BASE (24.0m W × 44.0m D = 1,056 m²) + STREET-DATUM PUBLIC ROAD ---
  // Reinforced Andesite retaining plinth foundation (`y = -0.32..0.02` in elevated compound coordinates)
  // anchoring the +30 cm elevated compound cleanly down to the street datum with ZERO floating gaps!
  const retainingFoundation = new THREE.Mesh(
    new THREE.BoxGeometry(24.16, 0.34, 44.16),
    mats.andesite,
  )
  retainingFoundation.position.set(0, -0.15, -3.0)
  retainingFoundation.castShadow = true
  retainingFoundation.receiveShadow = true
  siteGroup.add(retainingFoundation)

  const lotGrass = new THREE.Mesh(
    new THREE.BoxGeometry(24.0, 0.14, 44.0),
    mats.lawn,
  )
  lotGrass.position.set(0, 0.07, -3.0)
  lotGrass.receiveShadow = true
  siteGroup.add(lotGrass)

  // Two-lane Indonesian public asphalt road stays at street datum (`y = 0`) inside `streetGroup`
  const publicRoad = createPublicFrontRoad(mats)
  streetGroup.add(publicRoad)

  // Roadside shade trees framing the public sidewalk at street datum
  for (const rx of [-16.8, 16.8]) {
    const streetTree = createDetailedTropicalTree(
      mats.base.warmTimber,
      mats.foliage,
      mats.foliageLight,
      4.9,
    )
    streetTree.position.set(rx, 0.16, 20.15)
    streetGroup.add(streetTree)
  }

  // Translucent 50 cm Street Floodwater Simulation plane (`y = 0.08..0.58 m`) covering ONLY outside the compound!
  const floodWaterMat = new THREE.MeshPhysicalMaterial({
    color: 0x92704a,
    transparent: true,
    opacity: 0.72,
    roughness: 0.18,
    metalness: 0.08,
    clearcoat: 0.85,
  })
  const streetFloodMesh = new THREE.Mesh(
    new THREE.BoxGeometry(64.0, 0.5, 13.5),
    floodWaterMat,
  )
  streetFloodMesh.position.set(0, 0.33, 25.85)
  streetFloodMesh.visible = false
  streetFloodMesh.name = 'weather:street-flood-50cm'
  streetGroup.add(streetFloodMesh)

  // Removable EPDM-sealed Aluminum Flood Barrier Stop-Logs (`Sekat Banjir 60 cm`) across BOTH front gates!
  const floodBarrierMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ec,
    roughness: 0.28,
    metalness: 0.78,
  })
  const hazardStripeMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.45,
  })
  const addFloodStopLog = (w: number, cx: number) => {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.56, 0.1),
      floodBarrierMat,
    )
    wall.position.set(cx, 0.44, 18.88)
    wall.castShadow = true
    floodDefenseGroup.add(wall)

    const topStripe = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.08, 0.12),
      hazardStripeMat,
    )
    topStripe.position.set(cx, 0.7, 18.88)
    floodDefenseGroup.add(topStripe)
  }
  addFloodStopLog(8.15, -2.98) // Automated Car Gate aluminum stop-log barrier
  addFloodStopLog(1.52, 3.75)  // Pedestrian & Motorbike Gate aluminum stop-log barrier

  // Paved driveway apron (front yard left/center, leading from automated gate into garage)
  const drivewayApron = new THREE.Mesh(
    new THREE.BoxGeometry(13.2, 0.18, 12.6),
    mats.paver,
  )
  drivewayApron.position.set(-2.6, 0.09, 12.3)
  drivewayApron.receiveShadow = true
  siteGroup.add(drivewayApron)

  // Straight paved corridor aligned DEAD-STRAIGHT (`X = +3.75`) from the 1.38m Pedestrian & Motorbike Gate
  // right between Garage (`X = +2.5`) & Gazebo (`X = +5.05`) directly to Grand Double Pintu Utama (`X = +3.75`)!
  const frontPedPath = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.19, 11.6),
    mats.paver,
  )
  frontPedPath.position.set(3.75, 0.095, 13.0)
  frontPedPath.receiveShadow = true
  siteGroup.add(frontPedPath)

  // Side setback stepping stones (left side X = -10.15)
  const stoneGeo = new THREE.BoxGeometry(1.15, 0.05, 0.65)
  for (let z = -21.0; z <= 5.5; z += 1.55) {
    const leftStep = new THREE.Mesh(stoneGeo, mats.andesite)
    leftStep.position.set(-10.15, 0.15, z)
    leftStep.receiveShadow = true
    siteGroup.add(leftStep)
  }

  // --- THOUGHTFULLY PLACED REALISTIC TROPICAL TREES & PALMS ---
  // All placed cleanly along perimeter garden borders — ZERO clipping against floodlights, roofs, or canopies!
  const treePlacements: Array<[number, number, number]> = [
    [-10.45, 16.4, 4.1], // Front-left corner Ketapang shade tree
    [10.45, 17.1, 3.2],  // Front-right corner ornamental shade tree (clear of Gazebo roof)
    [10.4, 6.2, 3.9],    // Mid-right framing Gazebo & Guest Lounge
    [-10.6, -5.0, 3.6],  // Mid-left well clear of Badminton floodlight (-8.85)
    [-10.6, -12.7, 3.8], // Center-left sideline midpoint (3.9m clear of both floodlights!)
    [-10.5, -19.2, 3.7], // Rear-left border well clear of floodlight (-16.55) & ART roof
    [10.3, -12.6, 4.0],  // Mid-right outside Covered Walkway
    [10.3, -23.4, 3.9],  // Rear-right corner behind Power House
  ]
  for (const [tx, tz, th] of treePlacements) {
    const tree = createDetailedTropicalTree(
      mats.base.warmTimber,
      mats.foliage,
      mats.foliageLight,
      th,
    )
    tree.position.set(tx, 0.14, tz)
    siteGroup.add(tree)
  }

  // Tall Tropical Palms flanking front entrance, open left garden, and Koi Pond waterfall (ZERO roof clipping!)
  const palmPlacements: Array<[number, number, number]> = [
    [10.9, 16.9, 5.4],   // Front-right fence corner (well clear of Gazebo roof)
    [-10.65, 3.2, 5.1],  // Mid-left garden buffer (well clear of extended Carport roof!)
    [-10.65, -23.6, 5.5],// Rear-left corner behind ART Pavilion
    [-0.2, -24.4, 6.1],  // Tall slender palm framing Koi Pond waterfall well above ART roof!
  ]
  for (const [px, pz, ph] of palmPlacements) {
    const palm = createTropicalPalm(mats.base.warmTimber, mats.foliageLight, ph)
    palm.position.set(px, 0.14, pz)
    siteGroup.add(palm)
  }

  // --- 2. NEAT SOLID COMPOUND FENCE + AUTOMATED CLOSED GATE + PEDESTRIAN DOOR ---
  const baseStoneH = 0.72
  const upperWallH = 1.68
  const totalWallH = baseStoneH + upperWallH

  const addFenceWall = (w: number, d: number, x: number, z: number) => {
    // Full natural Indonesian Andesite stone fence wall (weatherproof & anti-moss)
    const stoneWall = makeWall(w, totalWallH, d, x, z, mats.andesite)
    fenceGroup.add(stoneWall)

    // Subtle dark-steel horizontal reveal trim band
    const midTrim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.04, 0.06, d + 0.04),
      mats.base.darkSteel,
    )
    midTrim.position.set(x, baseStoneH + 0.02, z)
    fenceGroup.add(midTrim)

    // Overhanging dark stone/steel coping cap preventing rainwater streaks
    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.12, 0.1, d + 0.14),
      mats.base.darkSteel,
    )
    coping.position.set(x, totalWallH + 0.05, z)
    coping.castShadow = true
    fenceGroup.add(coping)
  }

  // Perimeter walls (X = ±11.85, Z = -24.85 rear, Z = +18.75 front)
  addFenceWall(0.28, 43.8, -11.85, -3.05)
  addFenceWall(0.28, 43.8, 11.85, -3.05)
  addFenceWall(24.0, 0.28, 0, -24.85)

  // Front compound walls flanking the Automated Car Gate (`X: -7.1..+1.15`) & 1.38m Pedestrian/Motorbike Gate
  // (`X: +3.06..+4.44`, dead-center at `X = +3.75` LASER-ALIGNED with Corridor & Grand Pintu Utama Rumah!)
  addFenceWall(4.75, 0.34, -9.48, 18.75)
  addFenceWall(1.66, 0.36, 1.98, 18.75)
  addFenceWall(7.17, 0.34, 8.27, 18.75)

  for (const pz of [-24.85, -16.0, -7.2, 1.5, 10.2, 18.75]) {
    for (const px of [-11.85, 11.85]) {
      fenceGroup.add(makeWall(0.46, totalWallH + 0.22, 0.46, px, pz, mats.andesite))
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.1, 0.56),
        mats.base.darkSteel,
      )
      cap.position.set(px, totalWallH + 0.27, pz)
      fenceGroup.add(cap)

      // Glowing cube pillar lantern on EVERY left & right perimeter fence pillar (`Z < 18.75`; front handled below)
      if (pz < 18.75) {
        const sideLantern = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.24, 0.24),
          mats.sconceGlow,
        )
        sideLantern.position.set(px, totalWallH + 0.44, pz)
        fenceGroup.add(sideLantern)

        const sideCap = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.05, 0.32),
          mats.base.darkSteel,
        )
        sideCap.position.set(px, totalWallH + 0.58, pz)
        fenceGroup.add(sideCap)
      }
    }
  }

  for (const px of [-7.1, 1.15, 2.82, 4.68]) {
    fenceGroup.add(makeWall(0.48, totalWallH + 0.32, 0.52, px, 18.75, mats.andesite))
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.1, 0.62),
      mats.base.darkSteel,
    )
    cap.position.set(px, totalWallH + 0.37, 18.75)
    fenceGroup.add(cap)

    // Modern top pillar lantern cube (`Lampu Pilar Atas`) + exterior wall sconce
    const lanternGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.24),
      mats.sconceGlow,
    )
    lanternGlass.position.set(px, totalWallH + 0.54, 18.75)
    fenceGroup.add(lanternGlass)

    const lanternCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.05, 0.32),
      mats.base.darkSteel,
    )
    lanternCap.position.set(px, totalWallH + 0.68, 18.75)
    fenceGroup.add(lanternCap)

    const sconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
    sconce.position.set(px, 1.78, 19.04)
    fenceGroup.add(sconce)
  }

  // Corner front pillar lanterns (`X = ±11.85`) + evenly spaced wall sconces across the front fence (`Z = 18.75`)
  for (const cx of [-11.85, 11.85]) {
    const cornerLantern = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.26, 0.26),
      mats.sconceGlow,
    )
    cornerLantern.position.set(cx, totalWallH + 0.45, 18.75)
    fenceGroup.add(cornerLantern)

    const cornerCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.05, 0.34),
      mats.base.darkSteel,
    )
    cornerCap.position.set(cx, totalWallH + 0.6, 18.75)
    fenceGroup.add(cornerCap)
  }

  for (const wx of [-9.5, 7.1, 9.6]) {
    const fenceSconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
    fenceSconce.position.set(wx, 1.68, 19.0)
    fenceGroup.add(fenceSconce)
  }

  // Backlit "RUMAH 1001" plaque, intercom & mailbox on center stone front wall (`X = 1.98`)
  const plaqueFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.56, 0.08),
    mats.base.darkSteel,
  )
  plaqueFrame.position.set(1.98, 1.72, 18.96)
  fenceGroup.add(plaqueFrame)

  const plaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 0.48),
    mats.plaqueMat,
  )
  plaqueFace.position.set(1.98, 1.72, 19.01)
  fenceGroup.add(plaqueFace)

  const intercom = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.28, 0.06),
    mats.base.darkSteel,
  )
  intercom.position.set(2.52, 1.32, 18.98)
  fenceGroup.add(intercom)

  const mailbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.14, 0.08),
    mats.grateSteel,
  )
  mailbox.position.set(1.98, 1.12, 18.96)
  fenceGroup.add(mailbox)

  // --- 2A. AUTOMATED CLOSED TELESCOPIC SLIDING MAIN GATE (X: -6.86..+1.16) ---
  const gateTrack = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 0.05, 0.28),
    mats.grateSteel,
  )
  gateTrack.position.set(-4.8, 0.18, 18.42)
  fenceGroup.add(gateTrack)

  const motorBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.42, 0.34),
    mats.base.darkSteel,
  )
  motorBox.position.set(-7.45, 0.4, 18.18)
  motorBox.castShadow = true
  fenceGroup.add(motorBox)

  const motorLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.05, 0.04),
    mats.solarLed,
  )
  motorLed.position.set(-7.45, 0.56, 18.0)
  fenceGroup.add(motorLed)

  const createSolidGateLeaf = (leafW: number, leafH: number): THREE.Group => {
    const leaf = new THREE.Group()
    const solidPanel = new THREE.Mesh(
      new THREE.BoxGeometry(leafW - 0.14, leafH - 0.14, 0.07),
      mats.woodPlank,
    )
    solidPanel.position.y = leafH / 2 + 0.06
    solidPanel.castShadow = true
    solidPanel.receiveShadow = true
    leaf.add(solidPanel)

    const topBar = new THREE.Mesh(
      new THREE.BoxGeometry(leafW, 0.09, 0.11),
      mats.base.darkSteel,
    )
    topBar.position.y = leafH + 0.03
    leaf.add(topBar)

    const botBar = new THREE.Mesh(
      new THREE.BoxGeometry(leafW, 0.11, 0.11),
      mats.base.darkSteel,
    )
    botBar.position.y = 0.08
    leaf.add(botBar)

    for (const sx of [-leafW / 2 + 0.045, leafW / 2 - 0.045]) {
      const stile = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, leafH, 0.11),
        mats.base.darkSteel,
      )
      stile.position.set(sx, leafH / 2 + 0.06, 0)
      leaf.add(stile)
    }

    for (const ry of [0.65, 1.3, 1.9]) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(leafW - 0.12, 0.035, 0.095),
        mats.base.darkSteel,
      )
      strip.position.y = ry
      leaf.add(strip)
    }
    return leaf
  }

  const leafW = 4.22
  const leafH = 2.28
  const slidingLeafA = createSolidGateLeaf(leafW, leafH)
  const slidingLeafB = createSolidGateLeaf(leafW, leafH)

  const closedPosA = -4.8
  const closedPosB = -0.8
  const openPosA = -9.45
  const openPosB = -9.3

  slidingLeafA.position.set(closedPosA, 0.18, 18.5)
  slidingLeafB.position.set(closedPosB, 0.18, 18.34)
  fenceGroup.add(slidingLeafA)
  fenceGroup.add(slidingLeafB)

  // Built-in *through-the-wall* Anti-Theft Parcel & Mail Drop Box (`Kotak Paket Tanam Anti-Maling`)
  // Embedded flush through the front Andesite fence right beside the Pedestrian Gate (`X = 5.45, Z = 18.75`):
  // Couriers drop packages from the street (+Z) into the anti-fishing hopper; homeowner collects dry from inside (-Z)!
  const parcelDropBox = createBuiltInParcelDropBox(mats)
  parcelDropBox.position.set(5.45, 0.56, 18.75)
  fenceGroup.add(parcelDropBox)

  // Modern Dual Organic/Inorganic Trash Bin Enclosure (`Kotak Sampah Depan`) at far-left street edge
  const trashEnclosure = createFrontTrashBinEnclosure(mats)
  trashEnclosure.position.set(-10.15, 0.16, 19.22)
  fenceGroup.add(trashEnclosure)

  // Cascading Indonesian Lee Kwan Yew Climbing Vines & Base Planters along the Front Fence (`Z = 18.75`)!
  const leftVines = createFenceClimbingVines(2.2, totalWallH, mats)
  leftVines.position.set(-8.4, 0.14, 18.75)
  fenceGroup.add(leftVines)

  const rightVines = createFenceClimbingVines(5.2, totalWallH, mats)
  rightVines.position.set(8.85, 0.14, 18.75)
  fenceGroup.add(rightVines)

  // --- 2B. SPACIOUS PEDESTRIAN & MOTORBIKE GATE (`PINTU PAGAR ORANG & MOTOR`, 1.38m wide, X: 3.06..4.44) ---
  // Extended rain canopy shelters BOTH the 1.38m gate AND couriers using the Parcel Drop Box (`X: 2.4..6.1`)!
  const pedCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(3.85, 0.14, 1.65),
    mats.coolRoof,
  )
  pedCanopy.position.set(4.3, 3.36, 18.92)
  pedCanopy.castShadow = true
  fenceGroup.add(pedCanopy)

  const pedCanopySoffit = new THREE.Mesh(
    new THREE.BoxGeometry(3.7, 0.04, 1.55),
    mats.woodPlank,
  )
  pedCanopySoffit.position.set(4.3, 3.27, 18.92)
  fenceGroup.add(pedCanopySoffit)

  const pedestrianDoorPivot = new THREE.Group()
  pedestrianDoorPivot.position.set(3.06, 0.18, 18.7)

  const pedDoorW = 1.38
  const pedDoorLeaf = createSolidGateLeaf(pedDoorW, 2.24)
  pedDoorLeaf.position.set(pedDoorW / 2, 0, 0)
  pedestrianDoorPivot.add(pedDoorLeaf)

  for (const hz of [-0.08, 0.08]) {
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8),
      mats.ceramicWhite,
    )
    handle.position.set(pedDoorW - 0.18, 1.18, hz)
    pedestrianDoorPivot.add(handle)
  }
  fenceGroup.add(pedestrianDoorPivot)

  // --- 3. FULL-LENGTH MONSOON-PROOF ANTI-TAMPIAS CARPORT (EXTENDING ALL THE WAY TO AUTOMATED GATE!) ---
  // Spans `X: -8.4..+2.5` (11.1m) × `Z: 6.9..18.2` (11.3m = ~125 m²) right up to the automated sliding gate!
  const garageFloor = createArchitecturalSlab({
    width: 11.1,
    depth: 11.2,
    thickness: 0.12,
    material: mats.base.concrete,
  })
  garageFloor.position.set(-2.9, 0.2, 12.55)
  groundFloorGroup.add(garageFloor)

  const drainTrench = new THREE.Mesh(
    new THREE.BoxGeometry(11.1, 0.04, 0.34),
    mats.grateSteel,
  )
  drainTrench.position.set(-2.9, 0.19, 18.12)
  groundFloorGroup.add(drainTrench)

  // 3 Cars parked cleanly forward: Bay 1 features the sculpted BYD Sealion 7 EV SUV right beside EV Wallbox A!
  const sealion7 = createBydSealion7(0x526575)
  sealion7.position.set(-6.95, 0.26, 10.65)
  groundFloorGroup.add(sealion7)

  const otherCars: Array<[number, number]> = [
    [-4.45, 0xf8fafc],
    [-1.95, 0x0f766e],
  ]
  for (const [cx, color] of otherCars) {
    const car = createStylizedCar(color)
    car.position.set(cx, 0.26, 10.65)
    groundFloorGroup.add(car)
  }

  // 4 Motorbikes cleanly parked in right bay (`X = +0.2, +1.35`), reachable directly through the 1.38m small gate!
  const bikeColors = [0xdc2626, 0x0284c7, 0xf59e0b, 0x1e293b]
  const bikeCoords: Array<[number, number]> = [
    [0.2, 9.65],
    [1.35, 9.65],
    [0.2, 11.65],
    [1.35, 11.65],
  ]
  bikeCoords.forEach(([bx, bz], i) => {
    const bike = createStylizedMotorbike(bikeColors[i] ?? 0x1e293b)
    bike.position.set(bx, 0.26, bz)
    groundFloorGroup.add(bike)
  })

  // Anti-Tampias side enclosures (solid lower wall + downward-angled rain louvers)
  // Left wall extends full length to front gate (`Z = 6.9..18.0`); right wall frames Garage-Walkway boundary!
  const addAntiTampiasSide = (x: number, length: number, centerZ: number, flipOut: number) => {
    const lowerWall = makeWall(0.22, 1.45, length, x, centerZ, mats.andesite)
    lowerWall.position.y = 0.24 + 1.45 / 2
    groundFloorGroup.add(lowerWall)

    const upperLouvers = createRainBaffleLouvers({
      width: length - 0.1,
      height: 1.72,
      bladeSpacing: 0.15,
      bladeMaterial: mats.woodPlank,
      frameMaterial: mats.base.darkSteel,
    })
    upperLouvers.rotation.y = flipOut * (Math.PI / 2)
    upperLouvers.position.set(x, 1.7, centerZ)
    groundFloorGroup.add(upperLouvers)
  }

  addAntiTampiasSide(-8.2, 10.9, 12.45, -1)
  addAntiTampiasSide(2.5, 5.1, 11.1, 1)

  // Mid-span & front-gate structural Andesite carport columns (completely clear of sliding gate opening!)
  for (const px of [-8.2, 2.5]) {
    groundFloorGroup.add(makeWall(0.38, 3.52, 0.38, px, 13.6, mats.andesite))
  }
  groundFloorGroup.add(makeWall(0.38, 3.52, 0.38, -8.2, 18.0, mats.andesite))
  // Single clean shared column at `(2.48, 18.05)` carrying BOTH carport front-right & arrival canopy front-left!
  groundFloorGroup.add(makeWall(0.38, 3.52, 0.38, 2.48, 18.05, mats.andesite))

  // Full-Length Cool-Roof Twinwall uPVC Carport Canopy (`X: -8.46..+2.50`, flush with Arrival Canopy!)
  // spanning `Z = 6.9..18.35` right up to the Automated Gate with ZERO front-right pillar overhang!
  const garageRoofBase = new THREE.Group()
  garageRoofBase.position.set(-2.98, 3.58, 12.62)

  const garageCoolRoof = new THREE.Mesh(
    new THREE.BoxGeometry(10.96, 0.18, 11.45),
    mats.coolRoof,
  )
  garageCoolRoof.position.y = 0.12
  garageCoolRoof.rotation.x = THREE.MathUtils.degToRad(1.6)
  garageCoolRoof.castShadow = true
  garageCoolRoof.receiveShadow = true
  garageRoofBase.add(garageCoolRoof)

  const garageSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(10.65, 0.06, 11.15),
    mats.woodPlank,
  )
  garageRoofBase.add(garageSoffit)

  // Deep front anti-tampias valance (`lisplang`) right above the automated sliding gate (`y = 3.08..3.66`)
  const frontValance = new THREE.Mesh(
    new THREE.BoxGeometry(10.96, 0.56, 0.16),
    mats.base.darkSteel,
  )
  frontValance.position.set(0, -0.2, 5.66)
  frontValance.castShadow = true
  garageRoofBase.add(frontValance)

  // Crisp side steel fascia trims along left & right carport edges
  for (const sx of [-5.44, 5.44]) {
    const sideFascia = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.24, 11.45),
      mats.base.darkSteel,
    )
    sideFascia.position.set(sx, 0.04, 0)
    garageRoofBase.add(sideFascia)
  }
  groundFloorGroup.add(garageRoofBase)

  const garageDownspoutL = createRainDownspout(3.55, mats.base.darkSteel)
  garageDownspoutL.position.set(-8.42, 0.18, 18.12)
  groundFloorGroup.add(garageDownspoutL)

  const garageDownspoutR = createRainDownspout(3.55, mats.base.darkSteel)
  garageDownspoutR.position.set(2.22, 0.18, 18.05)
  groundFloorGroup.add(garageDownspoutR)

  // --- EV HOME CHARGING STATION (BYD Sealion 7 82.56 kWh Ready · Dedicated New PLN 7,700 VA Meter!) ---
  // 2 × 7.4 kW AC Type-2 Wallbox Chargers mounted cleanly inside the Carport (`X = -7.95` & rear wall)
  const evChargerA = createEvWallboxCharger(mats)
  evChargerA.rotation.y = Math.PI / 2
  evChargerA.position.set(-7.98, 1.48, 10.65)
  groundFloorGroup.add(evChargerA)

  const evChargerB = createEvWallboxCharger(mats)
  evChargerB.position.set(-4.45, 1.48, 6.1)
  groundFloorGroup.add(evChargerB)

  // Dedicated PLN EV Home Charging Sub-Meter & MCB Protection Box on mid-left carport column
  const evMeterBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.44, 0.32),
    mats.ceramicWhite,
  )
  evMeterBox.position.set(-7.95, 1.62, 13.6)
  groundFloorGroup.add(evMeterBox)

  const evMeterLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.08, 0.14),
    mats.screenGlow,
  )
  evMeterLed.position.set(-7.88, 1.68, 13.6)
  groundFloorGroup.add(evMeterLed)

  // --- 3B. FRONT YARD COFFEE GAZEBO (`GAZEBO SANTAI & NGOPI`, X: +5.7..+10.5, Z: +10.5..+14.5) ---
  // Left roof eave at `X = 5.20` (20cm clear of Arrival Canopy `X = 5.00`), rear eave at `Z = 10.00` (clear of Entry Canopy `Z = 9.90`)!
  const frontGazebo = createFrontGazebo(mats)
  frontGazebo.position.set(8.1, 0.14, 12.5)
  groundFloorGroup.add(frontGazebo)

  // --- 3C. SHELTERED FRONT ENTRY PORCH (`TERAS MASUK`) + RAIN-SAFE GAZEBO-TO-HOUSE CANOPY ---
  // Raised stone terrace & steps aligned dead-straight at `X = +3.75` from Pedestrian/Motorbike Gate
  // straight into Grand Double `Pintu Utama` (`X = +3.75`), with a continuous rain canopy linking Gazebo <-> House!
  const frontEntryPorch = createArchitecturalSlab({
    width: 6.2,
    depth: 1.9,
    thickness: 0.32,
    material: mats.andesite,
  })
  frontEntryPorch.position.set(4.95, 0.22, 6.85)
  groundFloorGroup.add(frontEntryPorch)

  const frontEntryStep = createArchitecturalSlab({
    width: 4.8,
    depth: 0.55,
    thickness: 0.16,
    material: mats.paver,
  })
  frontEntryStep.position.set(4.55, 0.14, 7.98)
  groundFloorGroup.add(frontEntryStep)

  // Paved sheltered stepping patio connecting Gazebo directly to the Front Porch (`X: 4.8..8.8, Z: 7.7..10.4`)
  const gazeboLinkFloor = new THREE.Mesh(
    new THREE.BoxGeometry(4.1, 0.18, 2.7),
    mats.paver,
  )
  gazeboLinkFloor.position.set(6.95, 0.12, 9.05)
  gazeboLinkFloor.receiveShadow = true
  groundFloorGroup.add(gazeboLinkFloor)

  // Structural Andesite facade columns tying L1 directly into the L2 Integrated Balcony (`Z = 6.72`)!
  // Middle column at `X = +2.45` aligns with Garage right wall — completely clear of Pintu Utama (`X = 3.75`) & L2 doors!
  for (const cx of [-7.9, 2.45, 7.9]) {
    groundFloorGroup.add(makeWall(0.42, 3.72, 0.42, cx, 6.72, mats.andesite))
  }

  // Continuous rain-safe Cool-Roof canopy bridging the House Front Porch (`Z = 6.85`)
  // neatly up to the Coffee Gazebo roof eave (`Z = 9.75`, `y = 3.46` clears Gazebo slope cleanly!)
  const entryCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(5.9, 0.15, 3.05),
    mats.coolRoof,
  )
  entryCanopy.position.set(5.45, 3.46, 8.32)
  entryCanopy.castShadow = true
  groundFloorGroup.add(entryCanopy)

  const entryCanopySoffit = new THREE.Mesh(
    new THREE.BoxGeometry(5.7, 0.05, 2.85),
    mats.woodPlank,
  )
  entryCanopySoffit.position.set(5.45, 3.36, 8.32)
  groundFloorGroup.add(entryCanopySoffit)

  // Slim dark-steel support posts anchoring the Gazebo-to-House rain canopy cleanly at `Z = 9.7`
  for (const px of [5.05, 8.25]) {
    const post = makeWall(0.12, 3.22, 0.12, px, 9.7, mats.base.darkSteel)
    post.position.y = 0.2 + 1.61
    groundFloorGroup.add(post)
  }

  // --- 3D. CONTINUOUS COVERED FRONT ARRIVAL CANOPY (`KANOPI SELASAR PINTU PAGAR -> PINTU RUMAH`) ---
  // Spans `X: +2.50..+5.36` at `y = 3.48` (48cm ABOVE Gazebo eave `X = 5.20, y = 3.00`!) —
  // 100% overlapping drip edge with ZERO Z-fighting and ZERO rain drops stepping between Gazebo & Walkway!
  const arrivalCanopyRoof = new THREE.Mesh(
    new THREE.BoxGeometry(2.86, 0.14, 8.45),
    mats.coolRoof,
  )
  arrivalCanopyRoof.position.set(3.93, 3.48, 14.05)
  arrivalCanopyRoof.castShadow = true
  groundFloorGroup.add(arrivalCanopyRoof)

  const arrivalCanopySoffit = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.04, 8.3),
    mats.woodPlank,
  )
  arrivalCanopySoffit.position.set(3.93, 3.39, 14.05)
  groundFloorGroup.add(arrivalCanopySoffit)

  // Slender dark-steel fascia rails + columns framing the covered front arrival walkway cleanly
  // (Front-left `(2.56, 18.1)` shares the Carport stone column at `(2.48, 18.05)` — zero double-column clutter!)
  for (const ax of [2.56, 4.94]) {
    const fascia = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.16, 8.45),
      mats.base.darkSteel,
    )
    fascia.position.set(ax, 3.47, 14.05)
    groundFloorGroup.add(fascia)

    const colZs = ax < 3.0 ? [12.6, 15.6] : [12.6, 15.6, 18.1]
    for (const az of colZs) {
      const col = makeWall(0.12, 3.2, 0.12, ax, az, mats.base.darkSteel)
      col.position.y = 0.18 + 1.6
      groundFloorGroup.add(col)
    }
  }

  // Visible recessed ceiling LED downlights along Front Arrival Canopy, Entry Canopy & Garage ceiling!
  for (const dz of [11.4, 14.0, 16.6]) {
    const dl = createCeilingDownlight(mats.base.darkSteel, mats.sconceGlow, 0.15)
    dl.position.set(3.75, 3.24, dz)
    groundFloorGroup.add(dl)
  }
  for (const gx of [-6.0, -2.8, 0.6]) {
    for (const gz of [8.6, 12.6, 16.4]) {
      const gdl = createCeilingDownlight(mats.base.darkSteel, mats.sconceGlow, 0.16)
      gdl.position.set(gx, 3.53, gz)
      groundFloorGroup.add(gdl)
    }
  }
  for (const ex of [3.75, 6.2]) {
    const edl = createCeilingDownlight(mats.base.darkSteel, mats.sconceGlow, 0.15)
    edl.position.set(ex, 3.33, 8.35)
    groundFloorGroup.add(edl)
  }

  // Garden Pathway Bollard Lights (`Lampu Taman Bollard`) lining front yard, BOTH left & right setbacks, and backyard!
  const bollardCoords: Array<[number, number]> = [
    [5.3, 17.2],
    [5.3, 14.8],
    [2.1, 17.2],
    [2.1, 14.8],
    [-9.2, 16.5],
    [-9.2, 12.2],
    [-9.5, 4.0],
    [-9.5, -2.5],
    [-9.5, -9.5],
    [-9.5, -16.5],
    [9.9, 6.4],
    [9.9, 1.2],
    [9.9, -4.2],
    [9.9, -10.5],
    [9.9, -16.5],
    [-2.5, -18.2],
    [2.5, -18.2],
  ]
  for (const [bx, bz] of bollardCoords) {
    const bollard = createGardenBollardLamp(mats.base.darkSteel, mats.sconceGlow)
    bollard.position.set(bx, 0.14, bz)
    siteGroup.add(bollard)
  }

  // Secondary covered Porch Smart Parcel Locker / Drop Bench right beside Pintu Utama (`X = 2.45, Z = 6.2`)
  // for large/food deliveries under CCTV & canopy without entering the house
  const porchDropLocker = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.82, 0.48),
    mats.base.darkSteel,
  )
  porchDropLocker.position.set(2.45, 0.38 + 0.41, 6.22)
  porchDropLocker.castShadow = true
  groundFloorGroup.add(porchDropLocker)

  const porchLockerTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.05, 0.52),
    mats.woodPlank,
  )
  porchLockerTop.position.set(2.45, 0.38 + 0.84, 6.22)
  groundFloorGroup.add(porchLockerTop)

  // --- 4. MAIN HOUSE L1 — CLEAR CIRCULATION, ALL PUNCHED DOORS & SEPARATED LIVING ---
  // Main house footprint: X: -8.0..+8.0 (16.0m), Z: -5.55..+6.0 (11.55m = 184.8 m²)
  const l1Plinth = createArchitecturalSlab({
    width: 16.0,
    depth: 11.6,
    thickness: 0.38,
    material: mats.base.concrete,
  })
  l1Plinth.position.set(0, 0.19, 0.22)
  groundFloorGroup.add(l1Plinth)

  const h1 = 3.32
  const l1Interior = new THREE.Group()
  l1Interior.position.y = 0.38
  groundFloorGroup.add(l1Interior)

  // --- EXTERIOR WALLS WITH REAL PUNCHED OPENINGS (WINDOWS + PATIO & SERVICE DOORS) ---
  // Left exterior wall (X = -7.9, Z center = 0.22, facing -X -> local x = targetZ - 0.22)
  const l1LeftWall = createWallWithOpenings({
    length: 11.6,
    height: h1,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: 3.6 - 0.22, bottomY: 0.95, width: 2.2, height: 1.75, panes: 2, hoodDepth: 0.72 },
      { x: -1.4 - 0.22, bottomY: 1.15, width: 1.8, height: 1.4, panes: 2, hoodDepth: 0.72 },
      { x: -4.1 - 0.22, bottomY: 1.05, width: 2.1, height: 1.6, panes: 2, hoodDepth: 0.72 },
    ],
  })
  l1LeftWall.rotation.y = -Math.PI / 2
  l1LeftWall.position.set(-7.9, 0, 0.22)
  l1Interior.add(l1LeftWall)

  // Rear exterior wall (Z = -5.55, X center = 0, facing -Z -> local x = -targetX)
  // Includes FULL-HEIGHT REAR SLIDING GLASS PATIO DOOR (`X = 0.35`) + REAR LAUNDRY SERVICE DOOR (`X = 7.15`)!
  const l1RearWall = createWallWithOpenings({
    length: 16.0,
    height: h1,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: -(-5.4), bottomY: 1.15, width: 2.3, height: 1.45, panes: 2 },
      { x: -(0.35), bottomY: 0.02, width: 4.2, height: 2.42, kind: 'door' },
      { x: -(5.0), bottomY: 1.2, width: 1.8, height: 1.35, panes: 2 },
      { x: -(7.15), bottomY: 0.02, width: 0.98, height: 2.22, kind: 'door' },
    ],
  })
  l1RearWall.rotation.y = Math.PI
  l1RearWall.position.set(0, 0, -5.55)
  l1Interior.add(l1RearWall)

  // PINTU BELAKANG: Unmistakable 4.2m 3-panel Sliding Glass Patio Door leading onto Teras Belakang & Badminton Court!
  const rearPatioDoor = createSlidingGlassDoor({
    width: 4.18,
    height: 2.4,
    wallThickness: 0.24,
    panels: 3,
    rainHood: true,
    hoodDepth: 2.1,
    windowRegistry: animatedWindows,
    doorRegistry: animatedDoors,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
    hoodMaterial: mats.coolRoof,
  })
  rearPatioDoor.rotation.y = Math.PI
  rearPatioDoor.position.set(0.35, 0, -5.55)
  l1Interior.add(rearPatioDoor)

  // Slim dark-steel support posts & valance framing the deep 2.1m monsoon-proof Rear Terrace Canopy
  for (const rpx of [-1.92, 2.62]) {
    const rPost = makeWall(0.11, 2.52, 0.11, rpx, -7.52, mats.base.darkSteel)
    rPost.position.y = 1.26
    l1Interior.add(rPost)
  }

  // Sheltered Rear Terrace (`Teras Belakang`) & wide Andesite garden steps straight to the Backyard & Badminton Court
  const rearPatioTerrace = createArchitecturalSlab({
    width: 5.0,
    depth: 1.85,
    thickness: 0.34,
    material: mats.andesite,
  })
  rearPatioTerrace.position.set(0.35, 0.21, -6.5)
  groundFloorGroup.add(rearPatioTerrace)

  const rearPatioStep = createArchitecturalSlab({
    width: 4.6,
    depth: 0.52,
    thickness: 0.16,
    material: mats.paver,
  })
  rearPatioStep.position.set(0.35, 0.14, -7.62)
  groundFloorGroup.add(rearPatioStep)

  // --- EXTREME 8-HOUR MONSOON STORMWATER DRAINAGE NETWORK (`U-DITCH + SUMUR RESAPAN + SUMP PUMP`) ---
  // 1) Rear terrace interception trench grate (`Z = -8.05`)
  const rearTerraceDrain = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.035, 0.28),
    mats.grateSteel,
  )
  rearTerraceDrain.position.set(0.35, 0.155, -8.08)
  groundFloorGroup.add(rearTerraceDrain)

  // 2) Continuous Left Setback U-Ditch Stormwater Grate Channel carrying backyard runoff cleanly to street (`X = -8.85`)
  const leftUDitch = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.035, 38.0),
    mats.grateSteel,
  )
  leftUDitch.position.set(-8.85, 0.155, -1.2)
  groundFloorGroup.add(leftUDitch)

  // 3) Badminton Court East Sideline Stormwater Trench Grate (`X = +6.05, Z: -18.4..-5.8`)
  const courtEastDrain = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.035, 12.6),
    mats.grateSteel,
  )
  courtEastDrain.position.set(6.05, 0.155, -12.1)
  groundFloorGroup.add(courtEastDrain)

  // 4) 3 × Deep Rainwater Infiltration Wells (`Sumur Resapan Dalam Ø 1,2m × 3m`) + UPS-backed Sump Pump Pit
  for (const [wx, wz] of [
    [-10.2, -6.4],
    [-10.2, -18.3],
    [9.4, -18.2],
  ] as const) {
    const wellRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 0.05, 18),
      mats.base.concrete,
    )
    wellRing.position.set(wx, 0.155, wz)
    groundFloorGroup.add(wellRing)

    const wellGrate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.06, 16),
      mats.grateSteel,
    )
    wellGrate.position.set(wx, 0.16, wz)
    groundFloorGroup.add(wellGrate)
  }

  // PINTU SERVIS BELAKANG: Opens DIRECTLY onto the Covered Rain-Safe Backyard Walkway (`X = 7.15`)!
  const rearServiceDoor = createModernDoor({
    width: 0.96,
    height: 2.2,
    wallThickness: 0.24,
    swingSign: 1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  rearServiceDoor.rotation.y = Math.PI
  rearServiceDoor.position.set(7.15, 0, -5.55)
  l1Interior.add(rearServiceDoor)

  // Right exterior wall (X = +7.9, Z center = -2.0, facing +X -> local x = -2.0 - targetZ)
  const l1RightWall = createWallWithOpenings({
    length: 7.2,
    height: h1,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: -2.0 - 0.1, bottomY: 1.55, width: 1.15, height: 0.95, panes: 1, hoodDepth: 0.72 },
      { x: -2.0 - -3.55, bottomY: 1.2, width: 1.9, height: 1.35, panes: 2, hoodDepth: 0.72 },
    ],
  })
  l1RightWall.rotation.y = Math.PI / 2
  l1RightWall.position.set(7.9, 0, -2.0)
  l1Interior.add(l1RightWall)

  // Front facade left (Guest room stone wall, X center = -5.3, facing +Z -> local x = targetX - (-5.3))
  const l1FrontLeftWall = createWallWithOpenings({
    length: 5.4,
    height: h1,
    thickness: 0.24,
    wallMaterial: mats.andesite,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: 0, bottomY: 0.95, width: 2.25, height: 1.8, panes: 2 },
    ],
  })
  l1FrontLeftWall.position.set(-5.3, 0, 5.9)
  l1Interior.add(l1FrontLeftWall)

  // Front facade center (Foyer plaster wall, `X: -2.6..+4.8`, length = 7.4, center X = +1.1)
  // Grand Double `Pintu Utama` sits DEAD-STRAIGHT at `X = +3.75` — laser-aligned with `Pintu Pagar` (`X = +3.75`)!
  const l1FrontCenterWall = createWallWithOpenings({
    length: 7.4,
    height: h1,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: -1.1 - 1.1, bottomY: 0.42, width: 1.55, height: 2.08, panes: 2 },
      { x: 1.25 - 1.1, bottomY: 0.42, width: 1.45, height: 2.08, panes: 2 },
      { x: 3.75 - 1.1, bottomY: 0.02, width: 1.62, height: 2.4, kind: 'door' },
    ],
  })
  l1FrontCenterWall.position.set(1.1, 0, 5.9)
  l1Interior.add(l1FrontCenterWall)

  // PINTU UTAMA: Grand Double-Leaf Main Entrance Door (`X = +3.75, Z = 5.9`) — DEAD-STRAIGHT from Pintu Pagar!
  const mainEntryDoor = createModernDoor({
    width: 1.6,
    height: 2.38,
    wallThickness: 0.24,
    doubleLeaf: true,
    swingSign: -1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
    glassMaterial: mats.windowGlass,
  })
  mainEntryDoor.position.set(3.75, 0, 5.9)
  l1Interior.add(mainEntryDoor)

  for (const sx of [2.62, 4.82]) {
    const entrySconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
    entrySconce.position.set(sx, 2.05, 6.08)
    l1Interior.add(entrySconce)
  }

  // --- 4A. RUANG TAMU SEMI-OUTDOOR & PRIVATE (Front-Right `X: +4.8..+7.9`, 100% SEPARATED from Family Room!) ---
  // Solid Andesite wall separating Ruang Tamu from Foyer (`X = +4.8`) with REAL punched doorway!
  const foyerGuestDividerWall = createWallWithOpenings({
    length: 4.35,
    height: h1,
    thickness: 0.22,
    wallMaterial: mats.andesite,
    materials: mats.base,
    openings: [
      { x: 3.72 - 4.45, bottomY: 0.02, width: 0.96, height: 2.22, kind: 'door' },
    ],
  })
  foyerGuestDividerWall.rotation.y = Math.PI / 2
  foyerGuestDividerWall.position.set(4.8, 0, 3.72)
  l1Interior.add(foyerGuestDividerWall)

  // Solid full-height privacy wall isolating Ruang Tamu from interior Stair Corridor (`Z = +1.55`)
  l1Interior.add(makeWall(3.2, h1, 0.22, 6.35, 1.55, mats.plasterTextured))

  // Dedicated framed privacy door connecting Foyer <-> Semi-Outdoor Guest Lounge
  const foyerToGuestDoor = createModernDoor({
    width: 0.94,
    height: 2.2,
    wallThickness: 0.22,
    swingSign: 1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  foyerToGuestDoor.rotation.y = Math.PI / 2
  foyerToGuestDoor.position.set(4.8, 0, 4.45)
  l1Interior.add(foyerToGuestDoor)

  const guestLoungeDeck = createArchitecturalSlab({
    width: 3.1,
    depth: 4.3,
    thickness: 0.08,
    material: mats.woodPlank,
  })
  guestLoungeDeck.position.set(6.35, 0.04, 3.72)
  l1Interior.add(guestLoungeDeck)

  // Front screen of Ruang Tamu (`Z = 5.88`): CLEAR 1.25m framed outdoor entry portal (`X = 5.55`)
  // straight from the Front Porch + terracotta roster & stone privacy wall (`X = 6.25..7.85`)!
  l1Interior.add(makeWall(1.65, 1.18, 0.22, 7.05, 5.88, mats.andesite))
  l1Interior.add(makeWall(0.22, 1.18, 4.35, 7.88, 3.72, mats.andesite))

  // Framed outdoor Guest Lounge entry portal (`X = 5.55, Z = 5.88`)
  const guestPortalHead = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.1, 0.28),
    mats.base.darkSteel,
  )
  guestPortalHead.position.set(5.55, 2.4, 5.88)
  l1Interior.add(guestPortalHead)
  for (const px of [4.92, 6.18]) {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 2.42, 0.28),
      mats.base.darkSteel,
    )
    post.position.set(px, 1.21, 5.88)
    l1Interior.add(post)
  }

  const frontRoster = createRosterWall({
    cols: 6,
    rows: 7,
    cellSize: 0.26,
    material: mats.terracotta,
  })
  frontRoster.position.set(7.02, 1.2, 5.85)
  l1Interior.add(frontRoster)

  const rightAntiTampias = createRainBaffleLouvers({
    width: 4.1,
    height: 1.98,
    bladeSpacing: 0.16,
    bladeMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
  })
  rightAntiTampias.rotation.y = Math.PI / 2
  rightAntiTampias.position.set(7.85, 1.2, 3.72)
  l1Interior.add(rightAntiTampias)

  l1Interior.add(makeWall(0.36, h1, 0.36, 7.85, 5.85, mats.andesite))

  const guestRug = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.025, 2.2),
    mats.fabricSoft,
  )
  guestRug.position.set(6.35, 0.09, 3.55)
  l1Interior.add(guestRug)

  const guestSofaA = createDetailedSofa(mats, 2.15, mats.fabricSoft, 0xc26d48)
  guestSofaA.position.set(6.35, 0.08, 2.18)
  l1Interior.add(guestSofaA)

  const guestSofaB = createDetailedSofa(mats, 1.75, mats.fabricSoft, 0x0f766e)
  guestSofaB.rotation.y = -Math.PI / 2
  guestSofaB.position.set(7.15, 0.08, 3.85)
  l1Interior.add(guestSofaB)

  const guestCoffeeTable = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.36, 0.72),
    mats.woodPlank,
  )
  guestCoffeeTable.position.set(6.05, 0.26, 3.65)
  guestCoffeeTable.castShadow = true
  l1Interior.add(guestCoffeeTable)

  const guestPlant = createIndoorPlant(mats, 1.1)
  guestPlant.position.set(5.25, 0.08, 2.15)
  l1Interior.add(guestPlant)

  // Spinning Overhead Ceiling Fan (`Kipas Angin`) above the separated semi-outdoor guest lounge!
  const ceilingFan = createCeilingFan()
  ceilingFan.group.position.set(6.35, h1 - 0.04, 3.72)
  l1Interior.add(ceilingFan.group)

  // --- 4B. DEDICATED FOYER PARTITION + SLIDING PRIVACY DOOR TO FAMILY ROOM ---
  // True punched partition wall at `Z = +2.15` spanning `X: -2.7..+4.8` separating Foyer from private Family Room!
  const foyerFamilyWall = createWallWithOpenings({
    length: 7.5,
    height: h1,
    thickness: 0.18,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: 2.35 - 1.05, bottomY: 0.02, width: 2.0, height: 2.32, kind: 'door' },
    ],
  })
  foyerFamilyWall.position.set(1.05, 0, 2.15)
  l1Interior.add(foyerFamilyWall)

  // Framed 2-panel interior sliding privacy door connecting Foyer -> Private Family Room & Stair Hall
  const foyerToFamilyDoor = createSlidingGlassDoor({
    width: 1.96,
    height: 2.3,
    wallThickness: 0.18,
    panels: 2,
    doorRegistry: animatedDoors,
    glassMaterial: mats.windowGlass,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  foyerToFamilyDoor.position.set(2.35, 0, 2.15)
  l1Interior.add(foyerToFamilyDoor)

  const foyerConsole = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.82, 0.42),
    mats.woodPlank,
  )
  foyerConsole.position.set(-0.5, 0.41, 2.52)
  l1Interior.add(foyerConsole)

  const foyerMirror = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 1.05, 0.04),
    mats.base.glass,
  )
  foyerMirror.position.set(-0.5, 1.55, 2.28)
  l1Interior.add(foyerMirror)

  const foyerBench = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.44, 0.42),
    mats.woodPlank,
  )
  foyerBench.position.set(1.15, 0.22, 5.42)
  l1Interior.add(foyerBench)

  const foyerPlant = createIndoorPlant(mats, 1.0)
  foyerPlant.position.set(4.25, 0, 2.75)
  l1Interior.add(foyerPlant)

  // --- 4C. PRIVATE RUANG KELUARGA + TV (Rear-Center, aligned cleanly facing TV Media Wall!) ---
  const familyRug = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.025, 3.4),
    mats.fabricSoft,
  )
  familyRug.position.set(-0.55, 0.012, -1.75)
  l1Interior.add(familyRug)

  const familySofa = createDetailedSofa(mats, 3.1, mats.fabricDark, 0xd97706)
  familySofa.position.set(-0.55, 0, -2.95)
  l1Interior.add(familySofa)

  const familyLounger = createDetailedSofa(mats, 1.8, mats.fabricDark, 0x0f766e)
  familyLounger.rotation.y = Math.PI / 2
  familyLounger.position.set(-2.15, 0, -1.35)
  l1Interior.add(familyLounger)

  const familyTable = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.36, 0.78),
    mats.woodPlank,
  )
  familyTable.position.set(-0.55, 0.18, -1.35)
  familyTable.castShadow = true
  l1Interior.add(familyTable)

  const familyLamp = createFloorLamp(mats)
  familyLamp.position.set(-2.25, 0, -3.1)
  l1Interior.add(familyLamp)

  const familyPlant = createIndoorPlant(mats, 1.25)
  familyPlant.position.set(2.55, 0, -4.6)
  l1Interior.add(familyPlant)

  // Slatted wood & stone TV media wall mounted neatly along left side of private divider (`Z = +1.92`)
  const tvBackdrop = makeWall(3.1, 2.7, 0.16, -0.75, 1.92, mats.andesite)
  l1Interior.add(tvBackdrop)

  const tvCredenza = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.46, 0.48),
    mats.woodPlank,
  )
  tvCredenza.position.set(-0.75, 0.23, 1.56)
  l1Interior.add(tvCredenza)

  const tvScreen = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 1.15, 0.06),
    mats.screenGlow,
  )
  tvScreen.position.set(-0.75, 1.42, 1.8)
  l1Interior.add(tvScreen)

  const familyAc = createIndoorAcUnit(mats)
  familyAc.rotation.y = Math.PI
  familyAc.position.set(-0.75, 2.82, 1.78)
  l1Interior.add(familyAc)

  // --- 4D. KAMAR TAMU + KAMAR MANDI DALAM (Front-Left, REAL PUNCHED DOORWAYS!) ---
  const guestRightWall = createWallWithOpenings({
    length: 6.4,
    height: h1,
    thickness: 0.16,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: 2.7 - 1.15, bottomY: 0.02, width: 0.94, height: 2.18, kind: 'door' },
    ],
  })
  guestRightWall.rotation.y = Math.PI / 2
  guestRightWall.position.set(-2.7, 0, 2.7)
  l1Interior.add(guestRightWall)

  l1Interior.add(makeWall(5.2, h1, 0.16, -5.3, -0.5, mats.plasterTextured))

  const guestBathPartition = createWallWithOpenings({
    length: 5.1,
    height: h1,
    thickness: 0.14,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: -4.1 - -5.35, bottomY: 0.02, width: 0.82, height: 2.12, kind: 'door' },
    ],
  })
  guestBathPartition.position.set(-5.35, 0, 1.5)
  l1Interior.add(guestBathPartition)

  const guestRoomDoor = createModernDoor({
    width: 0.92,
    height: 2.16,
    wallThickness: 0.16,
    swingSign: -1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  guestRoomDoor.rotation.y = Math.PI / 2
  guestRoomDoor.position.set(-2.7, 0, 1.15)
  l1Interior.add(guestRoomDoor)

  const guestBathDoor = createModernDoor({
    width: 0.8,
    height: 2.1,
    wallThickness: 0.14,
    swingSign: -1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  guestBathDoor.position.set(-4.1, 0, 1.5)
  l1Interior.add(guestBathDoor)

  const guestBed = createBedroomFurnishing(mats, 1.65, 2.0, 0xb45309)
  guestBed.rotation.y = Math.PI / 2
  guestBed.position.set(-6.1, 0, 3.7)
  l1Interior.add(guestBed)

  const guestWardrobe = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 2.3, 1.75),
    mats.woodPlank,
  )
  guestWardrobe.position.set(-3.12, 1.15, 4.45)
  l1Interior.add(guestWardrobe)

  const guestAc = createIndoorAcUnit(mats)
  guestAc.rotation.y = -Math.PI / 2
  guestAc.position.set(-2.86, 2.65, 3.6)
  l1Interior.add(guestAc)

  const guestEnSuite = createBathroomFixtures(mats, false)
  guestEnSuite.position.set(-5.9, 0, 0.5)
  l1Interior.add(guestEnSuite)

  // --- 4E. DAPUR & RUANG MAKAN (Rear-Left, X: -7.8..-2.7, Z: -5.4..-0.6) ---
  l1Interior.add(createDetailedKitchen(mats))

  const diningSet = createDetailedDiningSet(mats)
  diningSet.position.set(-5.1, 0, -1.75)
  l1Interior.add(diningSet)

  // --- 4F. OPEN SWITCHBACK STAIRCASE (L1 -> L2) & ACCESSIBLE KAMAR MANDI L1 ---
  // Stairwell shaft `X: +3.35..+5.35, Z: -1.55..+0.55` is WIDE OPEN toward the central hallway (`X = +3.2`)!
  // Corridor `Z: +0.55..+1.55` leads past the stairs straight to Kamar Mandi L1 (`X = +5.45..+7.8`)!
  l1Interior.add(makeWall(4.7, h1, 0.16, 5.55, -1.55, mats.plasterTextured))

  const sharedBathWall = createWallWithOpenings({
    length: 3.1,
    height: h1,
    thickness: 0.16,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: 0 - 1.02, bottomY: 0.02, width: 0.82, height: 2.12, kind: 'door' },
    ],
  })
  sharedBathWall.rotation.y = Math.PI / 2
  sharedBathWall.position.set(5.45, 0, 0)
  l1Interior.add(sharedBathWall)

  const sharedBathDoor = createModernDoor({
    width: 0.8,
    height: 2.1,
    wallThickness: 0.16,
    swingSign: 1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  sharedBathDoor.rotation.y = Math.PI / 2
  sharedBathDoor.position.set(5.45, 0, 1.02)
  l1Interior.add(sharedBathDoor)

  const sharedBath = createBathroomFixtures(mats, false)
  sharedBath.scale.set(0.82, 1, 0.82)
  sharedBath.position.set(6.7, 0, -0.35)
  l1Interior.add(sharedBath)

  // Real ergonomic U-shaped switchback timber & glass staircase climbing L1 -> L2 into L2 Central Hallway!
  const l1Staircase = createSwitchbackStaircase(
    3.62,
    mats.woodPlank,
    mats.base.darkSteel,
    mats.windowGlass,
  )
  l1Staircase.position.set(4.06, 0, -0.5)
  l1Interior.add(l1Staircase)

  // --- 4G. AREA LAUNDRY (Rear-Right, X: +3.2..+7.8, Z: -5.55..-1.55) WITH REAL PUNCHED DOORWAY ---
  const laundryWall = createWallWithOpenings({
    length: 4.0,
    height: h1,
    thickness: 0.16,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: -3.55 - -2.75, bottomY: 0.02, width: 0.9, height: 2.16, kind: 'door' },
    ],
  })
  laundryWall.rotation.y = Math.PI / 2
  laundryWall.position.set(3.2, 0, -3.55)
  l1Interior.add(laundryWall)

  const laundryInteriorDoor = createModernDoor({
    width: 0.88,
    height: 2.14,
    wallThickness: 0.16,
    swingSign: 1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  laundryInteriorDoor.rotation.y = Math.PI / 2
  laundryInteriorDoor.position.set(3.2, 0, -2.75)
  l1Interior.add(laundryInteriorDoor)

  l1Interior.add(createDetailedLaundry(mats))

  // Shaded Rear Service Outdoor AC Condenser Deck placed on the SOLID rear wall between Kitchen
  // window (`X = -4.25`) & Rear Patio Door (`X = -1.75`) — ZERO window occlusion!
  const l1OutdoorAc = createOutdoorAcDeck(mats, 1)
  l1OutdoorAc.rotation.y = Math.PI
  l1OutdoorAc.position.set(-3.05, 0.45, -6.08)
  l1Interior.add(l1OutdoorAc)

  // Ground Water Tank (`GWT 3.000 L`) manhole + Dual FRP Water Filters + Transfer Pump along Laundry East wall
  const groundWaterStation = createGroundWaterStation(mats)
  groundWaterStation.position.set(8.62, 0.14, -4.15)
  groundFloorGroup.add(groundWaterStation)

  // Warm L1 interior lights + visible architectural pendant & downlight fixtures
  const diningPendant = createModernPendantLamp(mats.base.darkSteel, mats.sconceGlow, 1.55)
  diningPendant.position.set(-5.1, h1 - 0.02, -1.75)
  l1Interior.add(diningPendant)

  const familyPendant = createModernPendantLamp(mats.base.darkSteel, mats.sconceGlow, 1.65)
  familyPendant.position.set(0.2, h1 - 0.02, -1.6)
  l1Interior.add(familyPendant)

  for (const [lx, lz] of [
    [-5.8, 3.5],  // Guest Bedroom
    [-5.5, -4.2], // Kitchen
    [1.8, 4.2],   // Foyer
    [5.5, -3.5],  // Laundry
  ] as const) {
    const dl = createCeilingDownlight(mats.base.darkSteel, mats.sconceGlow, 0.18)
    dl.position.set(lx, h1 - 0.03, lz)
    l1Interior.add(dl)
  }

  // Rear patio door wall sconces (`Pintu Belakang`)
  for (const rx of [-2.05, 2.75]) {
    const rearSconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
    rearSconce.position.set(rx, 2.15, -5.72)
    l1Interior.add(rearSconce)
  }

  // --- 5. SPACIOUS BACKYARD: OFFICIAL DOUBLES BADMINTON COURT (13.4m × 6.1m) + 4 LED FLOODLIGHT POLES ---
  // Generous clearance on all 4 sides: 3.4m from Main House, 2.75m from Rear Walkway, 2.75m from Left Fence!
  const badmintonCourt = createBadmintonCourt(
    mats.courtSurface,
    mats.base.darkSteel,
    mats.netMesh,
  )
  badmintonCourt.position.set(-1.6, 0.14, -12.7)
  groundFloorGroup.add(badmintonCourt)

  // 4 Corner LED Badminton Court Floodlight Poles (`Tiang Lampu Sorot LED Lapangan`)
  const floodPoleConfigs: Array<[number, number, number]> = [
    [-9.25, -8.85, -Math.PI * 0.25],
    [-9.25, -16.55, Math.PI * 0.25],
    [5.85, -8.85, -Math.PI * 0.75],
    [5.85, -16.55, Math.PI * 0.75],
  ]
  for (const [fx, fz, rotY] of floodPoleConfigs) {
    const pole = createCourtFloodlightPole(mats.base.darkSteel, mats.sconceGlow)
    pole.position.set(fx, 0.14, fz)
    pole.rotation.y = rotY
    groundFloorGroup.add(pole)
  }

  // --- 6. SEAMLESS CONTINUOUS COVERED RAIN-SAFE BACKYARD WALKWAY (`SELASAR BERATAP`) ---
  // Starts FLUSH against the house rear wall (`Z = -5.55`) directly enveloping `Pintu Servis Belakang`
  // (`X = 7.15`), runs unbroken to `Z = -20.4`, and turns 90° seamlessly across `X = -7.4..+8.05`
  // directly into the entry doors & steps of BOTH `Hybrid Power House` AND `Kamar ART` — ZERO gaps!
  const walkwayGroup = new THREE.Group()
  walkwayGroup.name = 'rumah1001:covered-backyard-walkway'

  // Segment A: Continuous right-side corridor straight from Pintu Servis Belakang (`X = 7.15, Z = -5.55..-18.7`)
  const walkFloorA = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.14, 14.85),
    mats.paver,
  )
  walkFloorA.position.set(7.15, 0.21, -12.98)
  walkFloorA.receiveShadow = true
  walkwayGroup.add(walkFloorA)

  // Raised dry threshold step directly outside Pintu Servis Belakang (`X = 7.15, Z = -5.85`)
  const serviceThresholdStep = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.12, 0.65),
    mats.andesite,
  )
  serviceThresholdStep.position.set(7.15, 0.3, -5.85)
  walkwayGroup.add(serviceThresholdStep)

  // Clean side stepping-stone apron branching from Covered Walkway to Badminton Court sideline
  const courtAccessPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.08, 2.2),
    mats.andesite,
  )
  courtAccessPad.position.set(5.95, 0.17, -12.7)
  walkwayGroup.add(courtAccessPad)

  const walkRoofA = new THREE.Mesh(
    new THREE.BoxGeometry(2.25, 0.14, 14.95),
    mats.coolRoof,
  )
  walkRoofA.position.set(7.15, 2.94, -12.98)
  walkRoofA.castShadow = true
  walkwayGroup.add(walkRoofA)

  const walkSoffitA = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.04, 14.8),
    mats.woodPlank,
  )
  walkSoffitA.position.set(7.15, 2.84, -12.98)
  walkwayGroup.add(walkSoffitA)

  // Upper 42cm anti-tampias wind-rain valance along outer edge of Covered Backyard Walkway (`X = 8.15` & `Z = -18.55`)
  const walkValanceA = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.42, 14.95),
    mats.base.darkSteel,
  )
  walkValanceA.position.set(8.22, 2.74, -12.98)
  walkwayGroup.add(walkValanceA)

  const walkValanceB = new THREE.Mesh(
    new THREE.BoxGeometry(16.0, 0.42, 0.08),
    mats.base.darkSteel,
  )
  walkValanceB.position.set(0.25, 2.74, -18.45)
  walkwayGroup.add(walkValanceB)

  for (const wz of [-6.0, -9.3, -12.6, -15.9, -18.7]) {
    for (const wx of [6.28, 8.02]) {
      const col = makeWall(0.12, 2.66, 0.12, wx, wz, mats.base.darkSteel)
      col.position.y = 0.28 + 1.33
      walkwayGroup.add(col)
    }
  }

  // Segment B: Seamless L-junction rear cross-corridor (`Z = -19.55, X = -7.4..+8.05`)
  // Physically touches the entry steps of BOTH Hybrid Power House (`Z = -20.55`) & Kamar ART (`Z = -20.55`)!
  const walkFloorB = new THREE.Mesh(
    new THREE.BoxGeometry(15.65, 0.14, 1.85),
    mats.paver,
  )
  walkFloorB.position.set(0.25, 0.21, -19.55)
  walkFloorB.receiveShadow = true
  walkwayGroup.add(walkFloorB)

  const walkRoofB = new THREE.Mesh(
    new THREE.BoxGeometry(16.0, 0.14, 2.28),
    mats.coolRoof,
  )
  walkRoofB.position.set(0.25, 2.94, -19.55)
  walkRoofB.castShadow = true
  walkwayGroup.add(walkRoofB)

  const walkSoffitB = new THREE.Mesh(
    new THREE.BoxGeometry(15.8, 0.04, 2.08),
    mats.woodPlank,
  )
  walkSoffitB.position.set(0.25, 2.84, -19.55)
  walkwayGroup.add(walkSoffitB)

  for (const wx of [-7.4, -3.5, 0.4, 4.3]) {
    const post = makeWall(0.12, 2.66, 0.12, wx, -18.7, mats.base.darkSteel)
    post.position.y = 0.28 + 1.33
    walkwayGroup.add(post)
  }
  const rearCornerPost = makeWall(0.12, 2.66, 0.12, 8.02, -20.38, mats.base.darkSteel)
  rearCornerPost.position.y = 0.28 + 1.33
  walkwayGroup.add(rearCornerPost)

  // Visible recessed ceiling LED downlights along the entire Covered Backyard Walkway (`Selasar Beratap`)!
  for (const wz of [-7.5, -10.8, -14.1, -17.4]) {
    const wdl = createCeilingDownlight(mats.base.darkSteel, mats.sconceGlow, 0.14)
    wdl.position.set(7.15, 2.81, wz)
    walkwayGroup.add(wdl)
  }
  for (const wx of [-5.2, -1.6, 2.0, 5.6]) {
    const wdlB = createCeilingDownlight(mats.base.darkSteel, mats.sconceGlow, 0.14)
    wdlB.position.set(wx, 2.81, -19.55)
    walkwayGroup.add(wdlB)
  }

  groundFloorGroup.add(walkwayGroup)

  // --- 7. BACKYARD DETACHED PAVILION A: KAMAR ART (`Z = -22.25`, door directly on Covered Walkway!) ---
  const artHouse = new THREE.Group()
  artHouse.name = 'rumah1001:art-pavilion'
  artHouse.position.set(-5.4, 0.14, -22.25)

  const artPlinth = createArchitecturalSlab({
    width: 5.5,
    depth: 3.7,
    thickness: 0.26,
    material: mats.base.concrete,
  })
  artPlinth.position.y = 0.13
  artHouse.add(artPlinth)

  const artH = 2.75
  const artBody = new THREE.Group()
  artBody.position.y = 0.26
  artHouse.add(artBody)

  artBody.add(makeWall(5.3, artH, 0.18, 0, -1.7, mats.plasterTextured))
  artBody.add(makeWall(0.18, artH, 3.5, -2.6, 0, mats.plasterTextured))
  artBody.add(makeWall(0.18, artH, 3.5, 2.6, 0, mats.plasterTextured))

  const artFrontWall = createWallWithOpenings({
    length: 5.3,
    height: artH,
    thickness: 0.18,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: -0.9, bottomY: 0.9, width: 1.75, height: 1.32, panes: 2 },
      { x: 1.45, bottomY: 0.02, width: 0.94, height: 2.16, kind: 'door' },
    ],
  })
  artFrontWall.position.set(0, 0, 1.7)
  artBody.add(artFrontWall)

  const artDoor = createModernDoor({
    width: 0.92,
    height: 2.14,
    wallThickness: 0.18,
    swingSign: -1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  artDoor.position.set(1.45, 0, 1.7)
  artBody.add(artDoor)

  const artSconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
  artSconce.position.set(2.15, 1.85, 1.86)
  artBody.add(artSconce)

  const artBed = createBedroomFurnishing(mats, 1.25, 1.9, 0x475569)
  artBed.position.set(-1.3, 0, -0.3)
  artBody.add(artBed)

  const artAc = createIndoorAcUnit(mats)
  artAc.position.set(-1.2, 2.25, -1.52)
  artBody.add(artAc)

  const artOutdoorAc = createOutdoorAcDeck(mats, 1)
  artOutdoorAc.rotation.y = -Math.PI / 2
  artOutdoorAc.position.set(-3.12, 0.5, 0)
  artBody.add(artOutdoorAc)

  const artBath = createBathroomFixtures(mats, false)
  artBath.scale.set(0.65, 1, 0.65)
  artBath.position.set(1.5, 0, -0.7)
  artBody.add(artBath)

  // Private interior partition wall & framed door enclosing the ART En-Suite Bathroom
  const artBathWall = createWallWithOpenings({
    length: 1.9,
    height: artH,
    thickness: 0.14,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: -0.45, bottomY: 0.02, width: 0.72, height: 2.05, kind: 'door' },
    ],
  })
  artBathWall.rotation.y = Math.PI / 2
  artBathWall.position.set(0.45, 0, -0.75)
  artBody.add(artBathWall)

  artBody.add(makeWall(2.15, artH, 0.14, 1.52, 0.2, mats.plasterTextured))

  const artBathDoor = createModernDoor({
    width: 0.7,
    height: 2.03,
    wallThickness: 0.14,
    swingSign: 1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  artBathDoor.rotation.y = Math.PI / 2
  artBathDoor.position.set(0.45, 0, -0.3)
  artBody.add(artBathDoor)

  const artRoof = createSlopedTropicalRoof({
    width: 6.7,
    depth: 5.0,
    peakHeight: 1.25,
    roofMaterial: mats.coolRoof,
    trimMaterial: mats.base.darkSteel,
    soffitMaterial: mats.woodPlank,
    gableMaterial: mats.plasterTextured,
  })
  artRoof.position.y = artH
  artBody.add(artRoof)

  groundFloorGroup.add(artHouse)

  // --- 8. BACKYARD DETACHED PAVILION B: HYBRID POWER HOUSE (`Z = -22.25`, directly on Covered Walkway!) ---
  const powerHouse = new THREE.Group()
  powerHouse.name = 'rumah1001:hybrid-power-house'
  powerHouse.position.set(5.0, 0.14, -22.25)

  const powerPlinth = createArchitecturalSlab({
    width: 5.4,
    depth: 3.7,
    thickness: 0.28,
    material: mats.andesite,
  })
  powerPlinth.position.y = 0.14
  powerHouse.add(powerPlinth)

  const pH = 2.75
  const powerBody = new THREE.Group()
  powerBody.position.y = 0.28
  powerHouse.add(powerBody)

  powerBody.add(makeWall(5.2, pH, 0.18, 0, -1.7, mats.plasterTextured))
  powerBody.add(makeWall(0.18, pH, 3.5, -2.55, 0, mats.plasterTextured))
  powerBody.add(makeWall(0.18, pH, 3.5, 2.55, 0, mats.plasterTextured))

  const powerFrontWall = createWallWithOpenings({
    length: 5.2,
    height: pH,
    thickness: 0.18,
    wallMaterial: mats.andesite,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: -1.35, bottomY: 0.82, width: 1.7, height: 1.45, panes: 2, hoodDepth: 0.65 },
      { x: 0.35, bottomY: 0.02, width: 0.94, height: 2.15, kind: 'door' },
      { x: 1.72, bottomY: 1.15, width: 1.15, height: 1.35, kind: 'door' },
    ],
  })
  powerFrontWall.position.set(0, 0, 1.7)
  powerBody.add(powerFrontWall)

  const powerDoor = createModernDoor({
    width: 0.92,
    height: 2.13,
    wallThickness: 0.18,
    swingSign: -1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.grateSteel,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  powerDoor.position.set(0.35, 0, 1.7)
  powerBody.add(powerDoor)

  const powerSconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
  powerSconce.position.set(-0.32, 1.85, 1.86)
  powerBody.add(powerSconce)

  const powerLouver = createRainBaffleLouvers({
    width: 1.15,
    height: 1.35,
    bladeSpacing: 0.14,
    bladeMaterial: mats.grateSteel,
    frameMaterial: mats.base.darkSteel,
  })
  powerLouver.position.set(1.72, 1.15, 1.7)
  powerBody.add(powerLouver)

  // LiFePO4 Solar Battery Rack (5 × 5.12 kWh = 25.6 kWh for >30% spare headroom)
  const batteryRack = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.05, 0.72),
    mats.base.darkSteel,
  )
  batteryRack.position.set(-1.55, 1.03, -0.75)
  batteryRack.castShadow = true
  powerBody.add(batteryRack)

  for (let b = 0; b < 5; b++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.065, 0.04), mats.solarLed)
    led.position.set(-1.55, 0.38 + b * 0.34, -0.37)
    powerBody.add(led)
  }

  // Hybrid Solar Inverter (12 kW) + UPS Tower Rack
  const upsRack = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 1.95, 0.75),
    mats.base.darkSteel,
  )
  upsRack.position.set(-0.1, 0.98, -0.75)
  upsRack.castShadow = true
  powerBody.add(upsRack)

  const upsDisplay = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.28, 0.04),
    mats.solarLed,
  )
  upsDisplay.position.set(-0.1, 1.55, -0.36)
  powerBody.add(upsDisplay)

  // PLN 7,700 VA Automatic Transfer Switch (ATS) Panel
  const plnPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 1.45, 0.32),
    mats.ceramicWhite,
  )
  plnPanel.position.set(1.35, 1.25, -1.35)
  powerBody.add(plnPanel)

  const plnStatus = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.14, 0.05),
    mats.plnLed,
  )
  plnStatus.position.set(1.35, 1.55, -1.17)
  powerBody.add(plnStatus)

  const powerAc = createIndoorAcUnit(mats)
  powerAc.position.set(-0.2, 2.25, -1.52)
  powerBody.add(powerAc)

  const powerOutdoorAc = createOutdoorAcDeck(mats, 1)
  powerOutdoorAc.rotation.y = Math.PI / 2
  powerOutdoorAc.position.set(3.08, 0.5, 0)
  powerBody.add(powerOutdoorAc)

  const powerRoof = createSlopedTropicalRoof({
    width: 6.6,
    depth: 5.0,
    peakHeight: 1.2,
    roofMaterial: mats.coolRoof,
    trimMaterial: mats.base.darkSteel,
    soffitMaterial: mats.woodPlank,
    gableMaterial: mats.plasterTextured,
  })
  powerRoof.position.y = pH
  powerBody.add(powerRoof)

  groundFloorGroup.add(powerHouse)

  // --- 9. MINIMALIST KOI FISH POND (`KOLAM IKAN MINIMALIS`) BETWEEN ART & POWER HOUSE ---
  // Nestled cleanly in the courtyard pocket (`X: -2.25..+1.85, Z: -23.8..-20.7`) right off the Covered Walkway!
  const koiPond = createMinimalistKoiPond(mats)
  koiPond.group.position.set(-0.2, 0.14, -22.25)
  groundFloorGroup.add(koiPond.group)

  for (const sx of [-7.9, 7.9]) {
    const sconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
    sconce.position.set(sx, 2.55, 6.04)
    l1Interior.add(sconce)
  }

  // Exterior L1 up-down wall sconces illuminating BOTH left (`X = -8.08`) & right (`X = +8.08`) facades!
  for (const sz of [4.8, 0.2, -4.8]) {
    const leftSconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
    leftSconce.rotation.y = -Math.PI / 2
    leftSconce.position.set(-8.08, 2.25, sz)
    l1Interior.add(leftSconce)

    const rightSconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
    rightSconce.rotation.y = Math.PI / 2
    rightSconce.position.set(8.08, 2.25, sz)
    l1Interior.add(rightSconce)
  }

  return {
    streetGroup,
    siteGroup,
    fenceGroup,
    groundFloorGroup,
    floodDefenseGroup,
    streetFloodMesh,
    ceilingFan,
    koiPond,
    gateRig: {
      slidingLeafA,
      slidingLeafB,
      closedPosA,
      closedPosB,
      openPosA,
      openPosB,
      pedestrianDoorPivot,
    },
  }
}
