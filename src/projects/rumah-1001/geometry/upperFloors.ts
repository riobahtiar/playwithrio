import * as THREE from 'three'
import { createArchitecturalSlab } from '~/projects/modern-pavilion/exports'
import { createRosterWall, createSolarPanelArray } from '../exports'
import {
  createCeilingDownlight,
  createDetailedTropicalTree,
  createGardenBollardLamp,
  createModernDoor,
  createModernPendantLamp,
  createRainBaffleLouvers,
  createRainDownspout,
  createSlabWithCutout,
  createSlidingGlassDoor,
  createSlopedTropicalRoof,
  createSwitchbackStaircase,
  createWallSconce,
  createWallWithOpenings,
  type AnimatedDoorHandle,
  type AnimatedWindowHandle,
} from './architecturalDetails'
import {
  createDetailedGymEquipment,
  createDetailedHomeOffice,
  createDetailedSofa,
  createFloorLamp,
  createIndoorAcUnit,
  createIndoorPlant,
  createOutdoorAcDeck,
  createRoofWaterTankPlatform,
} from './furnishingsAndMep'
import {
  createBathroomFixtures,
  createBedroomFurnishing,
  makeWall,
  type TropicalHouseMaterials,
} from './siteAndGroundFloor'

/**
 * Upper-story groups returned by {@link buildUpperFloors}.
 */
export interface UpperFloorsResult {
  secondFloorGroup: THREE.Group
  thirdFloorGroup: THREE.Group
  roofAndSolarGroup: THREE.Group
}

/**
 * Builds Level 2 (integrated flush stone-and-louver balcony tied into the L1->L3
 * structural grid, 4 large en-suite bedrooms with true punched interior doorways,
 * 3 front balcony doors, real stairwell floor cutout & L2->L3 switchback stairs),
 * Level 3 (Stairwell Penthouse Vestibule, Home Office, Storage, Home Gym, L3
 * Toilet & Shower, and flush integrated Rooftop Garden), and the High-SRI
 * Cool-Roof Twinwall uPVC pitched roof topped with the 20 × 550 Wp (11.0 kWp)
 * Solar Array and 2 × 1,050 L Stainless Steel 304 Rooftop Water Tanks.
 */
export function buildUpperFloors(
  mats: TropicalHouseMaterials,
  animatedWindows: AnimatedWindowHandle[],
  animatedDoors: AnimatedDoorHandle[],
): UpperFloorsResult {

  // Shared unified slab dimensions aligned flush with the 16.0m main house (`X: -8.0..+8.0`)
  // and spanning `Z = -5.75` (rear) to `+6.9` (integrated front balcony edge)
  const slabW = 16.2
  const slabD = 12.65
  const slabCenterZ = 0.575
  // Vertical ergonomic stairwell shaft world XZ: `X: +2.78..+5.34`, `Z: -1.55..+0.55`
  const stairCutout = {
    minX: 2.78,
    maxX: 5.34,
    minZ: -1.55 - slabCenterZ,
    maxZ: 0.55 - slabCenterZ,
  }

  // Helper to wrap any floor slab edge with a crisp dark-steel architectural cornice band
  const addPerimeterFascia = (parent: THREE.Group, y: number) => {
    const fFront = new THREE.Mesh(
      new THREE.BoxGeometry(slabW + 0.08, 0.12, 0.08),
      mats.base.darkSteel,
    )
    fFront.position.set(0, y, slabCenterZ + slabD / 2)
    parent.add(fFront)

    const fBack = fFront.clone()
    fBack.position.z = slabCenterZ - slabD / 2
    parent.add(fBack)

    const fLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.12, slabD + 0.08),
      mats.base.darkSteel,
    )
    fLeft.position.set(-slabW / 2, y, slabCenterZ)
    parent.add(fLeft)

    const fRight = fLeft.clone()
    fRight.position.x = slabW / 2
    parent.add(fRight)
  }

  // =========================================================================
  // LEVEL 2 (y = 3.7m to 7.25m) — 1 MASTER SUITE + 3 LARGE EN-SUITE BEDROOMS
  // =========================================================================
  const secondFloorGroup = new THREE.Group()
  secondFloorGroup.name = 'rumah1001:floor-2'
  secondFloorGroup.position.y = 3.7

  const h2 = 3.25

  // Real architectural slab & wood soffit with punched stairwell cutout (`X: 2.78..5.34, Z: -1.55..0.55`)
  const l2Slab = createSlabWithCutout({
    width: slabW,
    depth: slabD,
    thickness: 0.3,
    cutout: stairCutout,
    material: mats.base.concrete,
  })
  l2Slab.position.set(0, 0.15, slabCenterZ)
  secondFloorGroup.add(l2Slab)

  const l2Soffit = createSlabWithCutout({
    width: slabW - 0.2,
    depth: slabD - 0.2,
    thickness: 0.05,
    cutout: stairCutout,
    material: mats.woodPlank,
  })
  l2Soffit.position.set(0, -0.02, slabCenterZ)
  secondFloorGroup.add(l2Soffit)
  addPerimeterFascia(secondFloorGroup, 0.26)

  const l2 = new THREE.Group()
  l2.position.y = 0.3
  secondFloorGroup.add(l2)

  // --- EXTERIOR WALLS ALIGNED FLUSH WITH L1 (`X = ±7.9`, `Z = -5.55`, `Z = +5.2`) ---
  // Left wall (X = -7.9, Z center = -0.175, length = 10.95, facing -X -> local x = targetZ - (-0.175))
  const l2LeftWall = createWallWithOpenings({
    length: 10.95,
    height: h2,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: 3.15 + 0.175, bottomY: 0.92, width: 2.35, height: 1.78, panes: 2, hoodDepth: 0.72 },
      { x: 1.15 + 0.175, bottomY: 1.35, width: 1.05, height: 1.05, panes: 1, hoodDepth: 0.65 },
      { x: -3.3 + 0.175, bottomY: 0.92, width: 2.35, height: 1.78, panes: 2, hoodDepth: 0.72 },
    ],
  })
  l2LeftWall.rotation.y = -Math.PI / 2
  l2LeftWall.position.set(-7.9, 0, -0.175)
  l2.add(l2LeftWall)

  // Right wall (X = +7.9, Z center = -0.175, length = 10.95, facing +X -> local x = -0.175 - targetZ)
  const l2RightWall = createWallWithOpenings({
    length: 10.95,
    height: h2,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: -0.175 - 2.9, bottomY: 0.9, width: 2.8, height: 1.82, panes: 3, hoodDepth: 0.72 },
      { x: -0.175 - -2.85, bottomY: 1.35, width: 1.6, height: 1.15, panes: 2, hoodDepth: 0.68 },
    ],
  })
  l2RightWall.rotation.y = Math.PI / 2
  l2RightWall.position.set(7.9, 0, -0.175)
  l2.add(l2RightWall)

  // Rear wall aligned flush with L1 rear wall (`Z = -5.55`, facing -Z -> local x = -targetX)
  const l2RearWall = createWallWithOpenings({
    length: 16.0,
    height: h2,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: -(-5.6), bottomY: 0.92, width: 2.35, height: 1.78, panes: 2, hoodDepth: 0.6 },
      { x: -(-2.1), bottomY: 1.35, width: 1.05, height: 1.05, panes: 1, hoodDepth: 0.5 },
      { x: -(0.5), bottomY: 0.92, width: 2.35, height: 1.78, panes: 2, hoodDepth: 0.6 },
      { x: -(6.6), bottomY: 1.35, width: 1.45, height: 1.15, panes: 2, hoodDepth: 0.55 },
    ],
  })
  l2RearWall.rotation.y = Math.PI
  l2RearWall.position.set(0, 0, -5.55)
  l2.add(l2RearWall)

  // Front facade (`Z = +5.2`) with 3 REAL FLOOR-LEVEL BALCONY DOORS (Bed 2, Central Hallway, Master Suite)!
  const l2FrontWall = createWallWithOpenings({
    length: 16.0,
    height: h2,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: -4.6, bottomY: 0.02, width: 3.05, height: 2.36, kind: 'door' },
      { x: -0.05, bottomY: 0.02, width: 1.18, height: 2.3, kind: 'door' },
      { x: 4.55, bottomY: 0.02, width: 3.3, height: 2.36, kind: 'door' },
    ],
  })
  l2FrontWall.position.set(0, 0, 5.2)
  l2.add(l2FrontWall)

  // 1) Bedroom 2 Sliding Glass Balcony Door (`X = -4.6, Z = 5.2`)
  const bed2BalconyDoor = createSlidingGlassDoor({
    width: 3.02,
    height: 2.34,
    wallThickness: 0.24,
    panels: 3,
    windowRegistry: animatedWindows,
    doorRegistry: animatedDoors,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  bed2BalconyDoor.position.set(-4.6, 0, 5.2)
  l2.add(bed2BalconyDoor)

  // 2) L2 Central Hallway Balcony Access Door (`X = -0.05, Z = 5.2`) — lets everyone step onto the balcony!
  const hallBalconyDoor = createModernDoor({
    width: 1.14,
    height: 2.28,
    wallThickness: 0.24,
    swingSign: -1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
    glassMaterial: mats.windowGlass,
  })
  hallBalconyDoor.position.set(-0.05, 0, 5.2)
  l2.add(hallBalconyDoor)

  // Stone pilasters flanking the Hallway Balcony Door + decorative terracotta roster breeze transom above
  for (const px of [-0.95, 0.85]) {
    l2.add(makeWall(0.45, h2, 0.28, px, 5.24, mats.andesite))
  }
  const hallTransomRoster = createRosterWall({
    cols: 5,
    rows: 2,
    cellSize: 0.26,
    material: mats.terracotta,
  })
  hallTransomRoster.position.set(-0.05, 2.58, 5.32)
  l2.add(hallTransomRoster)

  // 3) Master Suite Sliding Glass Balcony Door (`X = +4.55, Z = 5.2`)
  const masterBalconyDoor = createSlidingGlassDoor({
    width: 3.28,
    height: 2.34,
    wallThickness: 0.24,
    panels: 3,
    windowRegistry: animatedWindows,
    doorRegistry: animatedDoors,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  masterBalconyDoor.position.set(4.55, 0, 5.2)
  l2.add(masterBalconyDoor)

  // --- INTEGRATED FLUSH L2 FRONT BALCONY (100% ALIGNED WITH LEFT & RIGHT FACADES AT `X = ±7.9`) ---
  // Continuous vertical Andesite corner & portal columns rising from L1 (`Z = 6.72`) straight into L3 slab!
  // Middle column at `X = +2.45` aligns cleanly with the Garage right wall & clears Master Suite's sliding door!
  for (const cx of [-7.9, 2.45, 7.9]) {
    l2.add(makeWall(0.42, h2, 0.42, cx, 6.72, mats.andesite))
  }

  // Flush stone front parapet (`width = 16.0`, `X: -8.0..+8.0`, `Z = 6.75`) + warm wood top rail
  l2.add(makeWall(15.8, 1.12, 0.22, 0, 6.75, mats.andesite))
  const balconyTopRail = new THREE.Mesh(
    new THREE.BoxGeometry(16.05, 0.08, 0.28),
    mats.woodPlank,
  )
  balconyTopRail.position.set(0, 1.16, 6.75)
  l2.add(balconyTopRail)

  // Inset side rain-baffle screens framed cleanly between L2 main wall (`Z = 5.2`) & corner columns (`Z = 6.72`)
  for (const bx of [-7.9, 7.9]) {
    const sideScreen = createRainBaffleLouvers({
      width: 1.32,
      height: h2 - 0.1,
      bladeSpacing: 0.16,
      bladeMaterial: mats.woodPlank,
      frameMaterial: mats.base.darkSteel,
    })
    sideScreen.rotation.y = (bx > 0 ? 1 : -1) * (Math.PI / 2)
    sideScreen.position.set(bx, 0.05, 5.95)
    l2.add(sideScreen)
  }

  // Neat built-in balcony stone planters tucked flush inside the parapet (`Z = 6.38`)
  for (const px of [-5.2, 5.2]) {
    const planter = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.42, 0.42),
      mats.andesite,
    )
    planter.position.set(px, 0.21, 6.38)
    l2.add(planter)

    const bush = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.36, 0.3),
      mats.foliageLight,
    )
    bush.position.set(px, 0.52, 6.38)
    l2.add(bush)
  }

  for (const sx of [-1.1, 1.0]) {
    const sconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
    sconce.position.set(sx, 2.25, 5.42)
    l2.add(sconce)
  }

  // Exterior L2 up-down wall sconces along BOTH left (`X = -8.08`) & right (`X = +8.08`) upper facades!
  for (const sz of [4.6, -0.2, -4.8]) {
    const l2LeftSconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
    l2LeftSconce.rotation.y = -Math.PI / 2
    l2LeftSconce.position.set(-8.08, 2.1, sz)
    l2.add(l2LeftSconce)

    const l2RightSconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
    l2RightSconce.rotation.y = Math.PI / 2
    l2RightSconce.position.set(8.08, 2.1, sz)
    l2.add(l2RightSconce)
  }

  // --- VERTICAL ERGONOMIC STAIRWELL + GLASS SAFETY GUARDRAIL + L2 FAMILY GALLERY ---
  // Stairwell shaft `X: +2.78..+5.34, Z: -1.55..+0.55` opens straight onto L2 Central Hallway (`X = +2.7`)!
  const l2Staircase = createSwitchbackStaircase(
    3.55,
    mats.woodPlank,
    mats.base.darkSteel,
    mats.windowGlass,
  )
  l2Staircase.position.set(4.06, 0, -0.5)
  l2.add(l2Staircase)

  // Sleek glass & wood-cap safety balustrade along stairwell void edges (`Z = -1.55`)
  const l2StairGlassRear = new THREE.Mesh(
    new THREE.BoxGeometry(2.56, 0.96, 0.03),
    mats.windowGlass,
  )
  l2StairGlassRear.position.set(4.06, 0.48, -1.53)
  l2.add(l2StairGlassRear)

  const l2StairCapRear = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.055, 0.07),
    mats.woodPlank,
  )
  l2StairCapRear.position.set(4.06, 0.98, -1.53)
  l2.add(l2StairCapRear)

  // Cozy L2 Central Hallway gallery console & indoor plant facing the front balcony door
  const l2GalleryRug = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.02, 3.1),
    mats.fabricSoft,
  )
  l2GalleryRug.position.set(-0.05, 0.01, 2.4)
  l2.add(l2GalleryRug)

  const l2GalleryPlant = createIndoorPlant(mats, 1.05)
  l2GalleryPlant.position.set(0.6, 0, 4.4)
  l2.add(l2GalleryPlant)

  // --- ROOM PARTITIONS (ALL TRUE PUNCHED DOORWAYS!) & RICH FURNISHINGS ---
  const addL2Door = (
    x: number,
    z: number,
    rotY = 0,
    w = 0.88,
    swingSign: 1 | -1 = -1,
  ) => {
    const d = createModernDoor({
      width: w,
      height: 2.16,
      wallThickness: 0.16,
      swingSign,
      doorRegistry: animatedDoors,
      leafMaterial: mats.woodPlank,
      frameMaterial: mats.base.darkSteel,
      handleMaterial: mats.ceramicWhite,
    })
    d.rotation.y = rotY
    d.position.set(x, 0, z)
    l2.add(d)
  }

  // 1) KAMAR UTAMA (Master Suite — Front-Right `X: +1.1..+7.9, Z: +0.6..+5.2`)
  //    + Direct Private En-Suite Spa Bath (`X: +5.4..+7.9, Z: -5.55..+0.6`)
  l2.add(makeWall(0.16, h2, 4.6, 1.1, 2.9, mats.plasterTextured))

  const masterSouthWall = createWallWithOpenings({
    length: 6.8,
    height: h2,
    thickness: 0.16,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: 2.15 - 4.5, bottomY: 0.02, width: 0.94, height: 2.18, kind: 'door' },
      { x: 6.6 - 4.5, bottomY: 0.02, width: 0.84, height: 2.18, kind: 'door' },
    ],
  })
  masterSouthWall.position.set(4.5, 0, 0.6)
  l2.add(masterSouthWall)

  addL2Door(2.15, 0.6, 0, 0.92, 1)  // Master Suite entry door from L2 Central Hallway
  addL2Door(6.6, 0.6, 0, 0.82, -1)  // Direct Master En-Suite Spa Bath door

  l2.add(makeWall(0.16, h2, 6.15, 5.4, -2.48, mats.plasterTextured))

  const masterBed = createBedroomFurnishing(mats, 2.25, 2.25, 0x0f766e)
  masterBed.rotation.y = -Math.PI / 2
  masterBed.position.set(5.55, 0, 2.85)
  l2.add(masterBed)

  const masterWardrobe = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 2.45, 3.1),
    mats.woodPlank,
  )
  masterWardrobe.position.set(1.55, 1.23, 2.95)
  l2.add(masterWardrobe)

  const masterLounge = createDetailedSofa(mats, 1.65, mats.fabricSoft, 0xc26d48)
  masterLounge.rotation.y = Math.PI
  masterLounge.position.set(3.2, 0, 4.35)
  l2.add(masterLounge)

  const masterLamp = createFloorLamp(mats)
  masterLamp.position.set(2.15, 0, 4.4)
  l2.add(masterLamp)

  const masterPlant = createIndoorPlant(mats, 1.1)
  masterPlant.position.set(7.15, 0, 4.45)
  l2.add(masterPlant)

  const masterBath = createBathroomFixtures(mats, true)
  masterBath.scale.set(1.12, 1, 1.18)
  masterBath.position.set(6.65, 0, -2.85)
  l2.add(masterBath)

  // 2) KAMAR TIDUR 2 (Front-Left `X: -7.9..-1.2, Z: +0.3..+5.2`) + En-Suite Bath
  const bed2RightWall = createWallWithOpenings({
    length: 4.9,
    height: h2,
    thickness: 0.16,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: 2.75 - 1.3, bottomY: 0.02, width: 0.9, height: 2.18, kind: 'door' },
    ],
  })
  bed2RightWall.rotation.y = Math.PI / 2
  bed2RightWall.position.set(-1.2, 0, 2.75)
  l2.add(bed2RightWall)
  addL2Door(-1.2, 1.3, Math.PI / 2, 0.88, -1) // Bedroom 2 entry door

  l2.add(makeWall(6.7, h2, 0.16, -4.55, 0.3, mats.plasterTextured))
  l2.add(makeWall(0.14, h2, 1.8, -5.2, 1.2, mats.plasterTextured))

  const bath2FrontWall = createWallWithOpenings({
    length: 2.7,
    height: h2,
    thickness: 0.14,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: -6.0 - -6.55, bottomY: 0.02, width: 0.8, height: 2.14, kind: 'door' },
    ],
  })
  bath2FrontWall.position.set(-6.55, 0, 2.1)
  l2.add(bath2FrontWall)
  addL2Door(-6.0, 2.1, 0, 0.78, -1) // Bedroom 2 En-Suite Bath door

  const bed2 = createBedroomFurnishing(mats, 1.8, 2.1, 0x0369a1)
  bed2.rotation.y = Math.PI / 2
  bed2.position.set(-5.75, 0, 3.65)
  l2.add(bed2)

  const bed2Wardrobe = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 2.3, 1.8),
    mats.woodPlank,
  )
  bed2Wardrobe.position.set(-1.6, 1.15, 3.65)
  l2.add(bed2Wardrobe)

  const bath2 = createBathroomFixtures(mats, false)
  bath2.scale.set(0.85, 1, 0.85)
  bath2.position.set(-6.5, 0, 1.2)
  l2.add(bath2)

  // 3) KAMAR TIDUR 3 (Rear-Left `X: -7.9..-1.6, Z: -5.55..-1.1`) + En-Suite Bath
  const bed3FrontWall = createWallWithOpenings({
    length: 6.3,
    height: h2,
    thickness: 0.16,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: -2.55 - -4.75, bottomY: 0.02, width: 0.9, height: 2.18, kind: 'door' },
    ],
  })
  bed3FrontWall.position.set(-4.75, 0, -1.1)
  l2.add(bed3FrontWall)
  addL2Door(-2.55, -1.1, 0, 0.88, -1) // Bedroom 3 entry door

  l2.add(makeWall(0.16, h2, 4.45, -1.6, -3.32, mats.plasterTextured))
  l2.add(makeWall(2.2, h2, 0.14, -2.7, -3.35, mats.plasterTextured))

  const bath3SideWall = createWallWithOpenings({
    length: 2.2,
    height: h2,
    thickness: 0.14,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: -4.45 - -4.15, bottomY: 0.02, width: 0.8, height: 2.14, kind: 'door' },
    ],
  })
  bath3SideWall.rotation.y = Math.PI / 2
  bath3SideWall.position.set(-3.8, 0, -4.45)
  l2.add(bath3SideWall)
  addL2Door(-3.8, -4.15, Math.PI / 2, 0.78, 1) // Bedroom 3 En-Suite Bath door

  const bed3 = createBedroomFurnishing(mats, 1.8, 2.1, 0x9a3412)
  bed3.position.set(-5.75, 0, -3.85)
  l2.add(bed3)

  const bed3Wardrobe = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 2.3, 1.75),
    mats.woodPlank,
  )
  bed3Wardrobe.position.set(-7.42, 1.15, -2.05)
  l2.add(bed3Wardrobe)

  const bed3Desk = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.74, 0.56),
    mats.woodPlank,
  )
  bed3Desk.position.set(-4.35, 0.37, -1.55)
  l2.add(bed3Desk)

  const bath3 = createBathroomFixtures(mats, false)
  bath3.scale.set(0.85, 1, 0.85)
  bath3.position.set(-2.7, 0, -4.45)
  l2.add(bath3)

  // 4) KAMAR TIDUR 4 (Rear-Center `X: -1.6..+5.4, Z: -5.55..-1.6`) + En-Suite Bath
  const bed4FrontWall = createWallWithOpenings({
    length: 7.0,
    height: h2,
    thickness: 0.16,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: 0.5 - 1.9, bottomY: 0.02, width: 0.9, height: 2.18, kind: 'door' },
    ],
  })
  bed4FrontWall.position.set(1.9, 0, -1.6)
  l2.add(bed4FrontWall)
  addL2Door(0.5, -1.6, 0, 0.88, -1) // Bedroom 4 entry door

  l2.add(makeWall(2.4, h2, 0.14, 4.2, -3.35, mats.plasterTextured))

  const bath4SideWall = createWallWithOpenings({
    length: 2.2,
    height: h2,
    thickness: 0.14,
    wallMaterial: mats.plasterTextured,
    materials: mats.base,
    openings: [
      { x: -4.45 - -4.15, bottomY: 0.02, width: 0.8, height: 2.14, kind: 'door' },
    ],
  })
  bath4SideWall.rotation.y = Math.PI / 2
  bath4SideWall.position.set(3.0, 0, -4.45)
  l2.add(bath4SideWall)
  addL2Door(3.0, -4.15, Math.PI / 2, 0.78, 1) // Bedroom 4 En-Suite Bath door

  const bed4 = createBedroomFurnishing(mats, 1.75, 2.05, 0x4338ca)
  bed4.position.set(0.45, 0, -3.85)
  l2.add(bed4)

  const bed4Wardrobe = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 2.3, 1.75),
    mats.woodPlank,
  )
  bed4Wardrobe.position.set(-1.18, 1.15, -4.15)
  l2.add(bed4Wardrobe)

  const bed4Desk = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.74, 0.56),
    mats.woodPlank,
  )
  bed4Desk.position.set(2.15, 0.37, -2.05)
  l2.add(bed4Desk)

  const bath4 = createBathroomFixtures(mats, false)
  bath4.scale.set(0.85, 1, 0.85)
  bath4.position.set(4.15, 0, -4.45)
  l2.add(bath4)

  // Indoor Inverter AC units for all 4 L2 Bedrooms
  const masterAc = createIndoorAcUnit(mats)
  masterAc.position.set(4.5, 2.7, 0.78)
  l2.add(masterAc)

  const bed2Ac = createIndoorAcUnit(mats)
  bed2Ac.position.set(-3.4, 2.7, 0.48)
  l2.add(bed2Ac)

  const bed3Ac = createIndoorAcUnit(mats)
  bed3Ac.rotation.y = Math.PI
  bed3Ac.position.set(-5.6, 2.7, -1.28)
  l2.add(bed3Ac)

  const bed4Ac = createIndoorAcUnit(mats)
  bed4Ac.rotation.y = Math.PI
  bed4Ac.position.set(0.4, 2.7, -1.78)
  l2.add(bed4Ac)

  // Hidden Shaded Rear Multi-Split Outdoor AC Condenser Decks positioned on SOLID wall sections —
  // ZERO overlap over any rear bathroom or bedroom window!
  const l2OutdoorDeckRight = createOutdoorAcDeck(mats, 2)
  l2OutdoorDeckRight.rotation.y = Math.PI
  l2OutdoorDeckRight.position.set(3.85, 0.45, -6.08)
  l2.add(l2OutdoorDeckRight)

  const l2OutdoorDeckLeft = createOutdoorAcDeck(mats, 1)
  l2OutdoorDeckLeft.rotation.y = Math.PI
  l2OutdoorDeckLeft.position.set(-3.55, 0.45, -6.08)
  l2.add(l2OutdoorDeckLeft)

  // Visible architectural L2 lighting: Master pendant, bedroom & balcony soffit ceiling downlights
  const masterPendant = createModernPendantLamp(mats.base.darkSteel, mats.sconceGlow, 1.35)
  masterPendant.position.set(4.5, h2 - 0.02, 2.85)
  l2.add(masterPendant)

  for (const [lx, lz] of [
    [-4.8, 3.6],  // Bedroom 2
    [-5.5, -3.5], // Bedroom 3
    [0.5, -3.5],  // Bedroom 4
    [-0.05, 1.8], // L2 Central Hallway
    [-4.8, 6.0],  // L2 Front Balcony Left
    [0.0, 6.0],   // L2 Front Balcony Center
    [4.8, 6.0],   // L2 Front Balcony Right
  ] as const) {
    const dl = createCeilingDownlight(mats.base.darkSteel, mats.sconceGlow, 0.16)
    dl.position.set(lx, h2 - 0.03, lz)
    l2.add(dl)
  }

  // =========================================================================
  // LEVEL 3 (y = 7.25m to 10.7m) — STAIRWELL VESTIBULE + OFFICE + STORAGE + GYM + ROOFTOP
  // =========================================================================
  const thirdFloorGroup = new THREE.Group()
  thirdFloorGroup.name = 'rumah1001:floor-3'
  thirdFloorGroup.position.y = 7.25

  const h3 = 3.15

  // Real L3 floor slab & wood soffit aligned FLUSH with L2 (`16.2m × 12.65m`) + stairwell cutout!
  const l3Slab = createSlabWithCutout({
    width: slabW,
    depth: slabD,
    thickness: 0.3,
    cutout: stairCutout,
    material: mats.base.concrete,
  })
  l3Slab.position.set(0, 0.15, slabCenterZ)
  thirdFloorGroup.add(l3Slab)

  const l3Soffit = createSlabWithCutout({
    width: slabW - 0.2,
    depth: slabD - 0.2,
    thickness: 0.05,
    cutout: stairCutout,
    material: mats.woodPlank,
  })
  l3Soffit.position.set(0, -0.02, slabCenterZ)
  thirdFloorGroup.add(l3Soffit)
  addPerimeterFascia(thirdFloorGroup, 0.26)

  const l3 = new THREE.Group()
  l3.position.y = 0.3
  thirdFloorGroup.add(l3)

  // --- L3 ENCLOSED WING + UNOBSTRUCTED STAIRWELL LOBBY (ZERO WALLS SLICING STAIRS!) ---
  // Layout:
  // - Home Office (`X: -7.9..-2.2, Z: -5.55..-0.6`) -> door at `X = -3.0, Z = -0.6`
  // - Storage Room (`X: -2.2..+0.6, Z: -5.55..-0.6`) -> door at `X = -0.8, Z = -0.6`
  // - Home Gym (`X: +0.6..+7.9, Z: -5.55..-1.65`) -> door at `X = +1.7, Z = -1.65` from Stair Lobby!
  // - Sheltered L3 Stairwell Lobby (`X: +0.6..+5.45, Z: -1.65..+0.85`): wraps the L2->L3 stairwell
  //   opening (`X: +2.78..+5.34, Z: -1.55..+0.55`) with full glass safety balustrade & wide 2.0m
  //   Sliding Glass Rooftop Exit Door (`X = +1.7, Z = +0.85`)!
  const l3RearWall = createWallWithOpenings({
    length: 16.0,
    height: h3,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: -(-5.0), bottomY: 1.0, width: 2.6, height: 1.55, panes: 2 },
      { x: -(4.6), bottomY: 1.0, width: 2.8, height: 1.55, panes: 2 },
    ],
  })
  l3RearWall.rotation.y = Math.PI
  l3RearWall.position.set(0, 0, -5.55)
  l3.add(l3RearWall)

  const l3LeftWall = createWallWithOpenings({
    length: 5.1,
    height: h3,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: 0, bottomY: 0.95, width: 2.25, height: 1.6, panes: 2 },
    ],
  })
  l3LeftWall.rotation.y = -Math.PI / 2
  l3LeftWall.position.set(-7.9, 0, -3.08)
  l3.add(l3LeftWall)

  // Right exterior wall of L3 Home Gym & L3 Toilet (`Z: -5.55..+0.85`, length = 6.4, center Z = -2.35)
  const l3RightWall = createWallWithOpenings({
    length: 6.4,
    height: h3,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: -2.35 - -3.6, bottomY: 0.95, width: 2.1, height: 1.6, panes: 2 },
      { x: -2.35 - -0.4, bottomY: 1.55, width: 1.1, height: 0.95, panes: 1 },
    ],
  })
  l3RightWall.rotation.y = Math.PI / 2
  l3RightWall.position.set(7.9, 0, -2.35)
  l3.add(l3RightWall)

  // Front wall of Home Office & Storage (`X: -8.0..+0.6, Z = -0.6`, length = 8.6, center X = -3.7)
  const l3FrontLeftWall = createWallWithOpenings({
    length: 8.6,
    height: h3,
    thickness: 0.24,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: -5.65 - -3.7, bottomY: 0.22, width: 2.9, height: 2.22, panes: 3, rainHood: false },
      { x: -3.0 - -3.7, bottomY: 0.02, width: 0.96, height: 2.2, kind: 'door' },
      { x: -0.8 - -3.7, bottomY: 0.02, width: 1.02, height: 2.2, kind: 'door' },
    ],
  })
  l3FrontLeftWall.position.set(-3.7, 0, -0.6)
  l3.add(l3FrontLeftWall)

  // Front wall of Home Gym (`X: +0.6..+8.0, Z = -1.65`, length = 7.4, center X = +4.3)
  // Cleanly sits BEHIND the Stairwell Opening (`Z = -1.55..+0.55`) & L3 Toilet (`X = +5.45..+7.9`)!
  const l3GymFrontWall = createWallWithOpenings({
    length: 7.4,
    height: h3,
    thickness: 0.22,
    wallMaterial: mats.plasterTextured,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: 1.7 - 4.3, bottomY: 0.02, width: 1.02, height: 2.2, kind: 'door' },
    ],
  })
  l3GymFrontWall.position.set(4.3, 0, -1.65)
  l3.add(l3GymFrontWall)

  // Interior partition walls separating Office | Storage | Gym
  l3.add(makeWall(0.16, h3, 4.95, -2.2, -3.08, mats.plasterTextured))
  l3.add(makeWall(0.16, h3, 4.95, 0.6, -3.08, mats.plasterTextured))

  // Distinct framed modern doors for Home Office, Storage Room, and Home Gym!
  for (const [dx, dz, dw] of [
    [-3.0, -0.6, 0.94],
    [-0.8, -0.6, 1.0],
    [1.7, -1.65, 1.0],
  ] as const) {
    const d = createModernDoor({
      width: dw,
      height: 2.18,
      wallThickness: 0.22,
      swingSign: -1,
      doorRegistry: animatedDoors,
      leafMaterial: mats.woodPlank,
      frameMaterial: mats.base.darkSteel,
      handleMaterial: mats.ceramicWhite,
    })
    d.position.set(dx, 0, dz)
    l3.add(d)
  }

  // --- SHELTERED L3 STAIRWELL PENTHOUSE LOBBY + L3 TOILET & SHOWER (`X: +0.6..+7.9, Z: -1.65..+0.85`) ---
  // L3 Toilet (`X: +5.45..+7.9, Z: -1.65..+0.85`) stacks vertically above L1 Bath & L2 Master Bath plumbing!
  l3.add(makeWall(0.18, h3, 1.48, 0.6, 0.12, mats.plasterTextured))
  l3.add(makeWall(0.18, h3, 2.52, 5.45, -0.4, mats.plasterTextured))

  const stairAndToiletFrontWall = createWallWithOpenings({
    length: 7.4,
    height: h3,
    thickness: 0.22,
    wallMaterial: mats.andesite,
    registry: animatedWindows,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    materials: mats.base,
    openings: [
      { x: 1.75 - 4.3, bottomY: 0.02, width: 2.0, height: 2.28, kind: 'door' },
      { x: 4.15 - 4.3, bottomY: 0.75, width: 1.55, height: 1.65, panes: 2, rainHood: false },
      { x: 6.55 - 4.3, bottomY: 0.02, width: 0.86, height: 2.16, kind: 'door' },
    ],
  })
  stairAndToiletFrontWall.position.set(4.3, 0, 0.85)
  l3.add(stairAndToiletFrontWall)

  // Wide 2.0m Sliding Glass Rooftop Exit Door + projecting 1.25m monsoon rain hood blocking 45° wind-driven rain!
  const rooftopExitDoor = createSlidingGlassDoor({
    width: 1.98,
    height: 2.26,
    wallThickness: 0.22,
    panels: 2,
    rainHood: true,
    hoodDepth: 1.25,
    windowRegistry: animatedWindows,
    doorRegistry: animatedDoors,
    curtainMaterial: mats.curtainLinen,
    glassMaterial: mats.windowGlass,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
    hoodMaterial: mats.base.concrete,
  })
  rooftopExitDoor.position.set(1.75, 0, 0.85)
  l3.add(rooftopExitDoor)

  // Matching projecting rain canopy over L3 Toilet door (`X = 6.55, Z = 0.85`)
  const l3ToiletHood = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.12, 1.05),
    mats.base.concrete,
  )
  l3ToiletHood.position.set(6.55, 2.38, 1.4)
  l3ToiletHood.castShadow = true
  l3.add(l3ToiletHood)

  // Framed door & full bathroom fixtures for L3 Toilet & Shower (`Kamar Mandi / Toilet L3`)
  const l3ToiletDoor = createModernDoor({
    width: 0.84,
    height: 2.14,
    wallThickness: 0.22,
    swingSign: -1,
    doorRegistry: animatedDoors,
    leafMaterial: mats.woodPlank,
    frameMaterial: mats.base.darkSteel,
    handleMaterial: mats.ceramicWhite,
  })
  l3ToiletDoor.position.set(6.55, 0, 0.85)
  l3.add(l3ToiletDoor)

  const l3Bathroom = createBathroomFixtures(mats, false)
  l3Bathroom.scale.set(0.84, 1, 0.84)
  l3Bathroom.position.set(6.7, 0, -0.5)
  l3.add(l3Bathroom)

  // Tempered glass & warm wood safety balustrade wrapping the L3 stairwell void (`X: +2.78..+5.34, Z: -1.55..+0.55`)
  const l3StairGuardFront = new THREE.Mesh(
    new THREE.BoxGeometry(2.58, 0.98, 0.03),
    mats.windowGlass,
  )
  l3StairGuardFront.position.set(4.06, 0.49, 0.56)
  l3.add(l3StairGuardFront)

  const l3StairGuardCapFront = new THREE.Mesh(
    new THREE.BoxGeometry(2.62, 0.055, 0.07),
    mats.woodPlank,
  )
  l3StairGuardCapFront.position.set(4.06, 1.0, 0.56)
  l3.add(l3StairGuardCapFront)

  const l3StairGuardWest = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.98, 1.05),
    mats.windowGlass,
  )
  l3StairGuardWest.position.set(2.77, 0.49, 0.05)
  l3.add(l3StairGuardWest)

  const l3StairGuardCapWest = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.055, 1.08),
    mats.woodPlank,
  )
  l3StairGuardCapWest.position.set(2.77, 1.0, 0.05)
  l3.add(l3StairGuardCapWest)

  // --- 3A. RUANG KERJA (Detailed Home Office + 1 PK Inverter AC) ---
  l3.add(createDetailedHomeOffice(mats))

  const officeAc = createIndoorAcUnit(mats)
  officeAc.rotation.y = -Math.PI / 2
  officeAc.position.set(-2.38, 2.62, -2.8)
  l3.add(officeAc)

  // --- 3B. GUDANG (Storage Room `X: -2.2..+0.6`) ---
  for (const sx of [-1.72, 0.12]) {
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 2.2, 3.6),
      mats.base.darkSteel,
    )
    rack.position.set(sx, 1.1, -3.25)
    l3.add(rack)
  }
  for (let i = 0; i < 4; i++) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.42, 0.5),
      mats.woodPlank,
    )
    box.position.set(-0.8, 0.21 + (i % 2) * 0.44, -4.6 + Math.floor(i / 2) * 0.7)
    l3.add(box)
  }

  // --- 3C. RUANG OLAHRAGA (Detailed Home Gym + 1.5 PK Inverter AC) ---
  l3.add(createDetailedGymEquipment(mats))

  const gymAc = createIndoorAcUnit(mats)
  gymAc.rotation.y = Math.PI / 2
  gymAc.position.set(0.78, 2.62, -3.5)
  l3.add(gymAc)

  // --- 3D. HALAMAN ATAS (Integrated Flush Rooftop Garden, Lounge & Stone Parapet) ---
  const rooftopDeck = createArchitecturalSlab({
    width: 8.6,
    depth: 5.5,
    thickness: 0.08,
    material: mats.woodPlank,
  })
  rooftopDeck.position.set(2.8, 0.04, 3.85)
  l3.add(rooftopDeck)

  const roofDrain = new THREE.Mesh(
    new THREE.BoxGeometry(15.6, 0.04, 0.22),
    mats.grateSteel,
  )
  roofDrain.position.set(0, 0.06, 1.15)
  l3.add(roofDrain)

  const roofPlanterBorder = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.28, 5.5),
    mats.andesite,
  )
  roofPlanterBorder.position.set(-4.65, 0.14, 3.85)
  l3.add(roofPlanterBorder)

  const rooftopLawn = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 0.22, 5.0),
    mats.lawn,
  )
  rooftopLawn.position.set(-4.65, 0.2, 3.85)
  rooftopLawn.receiveShadow = true
  l3.add(rooftopLawn)

  const roofTreeA = createDetailedTropicalTree(
    mats.base.warmTimber,
    mats.foliage,
    mats.foliageLight,
    2.5,
  )
  roofTreeA.position.set(-5.85, 0.28, 4.9)
  l3.add(roofTreeA)

  const roofTreeB = createDetailedTropicalTree(
    mats.base.warmTimber,
    mats.foliage,
    mats.foliageLight,
    2.1,
  )
  roofTreeB.position.set(-3.3, 0.28, 5.1)
  l3.add(roofTreeB)

  const roofSofa = createDetailedSofa(mats, 2.9, mats.fabricSoft, 0x0f766e)
  roofSofa.rotation.y = Math.PI
  roofSofa.position.set(2.8, 0.08, 4.85)
  l3.add(roofSofa)

  const roofTable = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.4, 0.82),
    mats.woodPlank,
  )
  roofTable.position.set(2.8, 0.26, 3.35)
  l3.add(roofTable)

  // Flush stone rooftop parapet walls + Dual Emergency Overflow Scuppers (`Scupper Darurat`) preventing pooling!
  l3.add(makeWall(15.8, 1.15, 0.22, 0, 6.75, mats.andesite))
  for (const scx of [-7.1, 7.1]) {
    const scupper = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.14, 0.34),
      mats.grateSteel,
    )
    scupper.position.set(scx, 0.18, 6.78)
    l3.add(scupper)
  }
  l3.add(makeWall(0.22, 1.15, 7.35, -7.9, 3.08, mats.andesite))
  l3.add(makeWall(0.22, 1.15, 5.9, 7.9, 3.8, mats.andesite))

  // Continuous corner pilaster caps tying the vertical L1->L2->L3 corner columns together!
  for (const cx of [-7.9, 7.9]) {
    l3.add(makeWall(0.42, 1.28, 0.42, cx, 6.72, mats.andesite))
    const colCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.08, 0.5),
      mats.base.darkSteel,
    )
    colCap.position.set(cx, 1.32, 6.72)
    l3.add(colCap)
  }

  const frontCap = new THREE.Mesh(
    new THREE.BoxGeometry(16.05, 0.08, 0.28),
    mats.woodPlank,
  )
  frontCap.position.set(0, 1.19, 6.75)
  l3.add(frontCap)

  const leftSideCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.08, 7.45),
    mats.woodPlank,
  )
  leftSideCap.position.set(-7.9, 1.19, 3.08)
  l3.add(leftSideCap)

  const rightSideCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.08, 5.98),
    mats.woodPlank,
  )
  rightSideCap.position.set(7.9, 1.19, 3.8)
  l3.add(rightSideCap)

  // Visible L3 Rooftop Lounge lighting: architectural wall sconces, garden bollards & room downlights!
  for (const sx of [-4.2, 0.4, 3.0, 5.5]) {
    const rSconce = createWallSconce(mats.base.darkSteel, mats.sconceGlow)
    rSconce.position.set(sx, 2.1, sx < 0.5 ? -0.42 : 1.02)
    l3.add(rSconce)
  }
  for (const [bx, bz] of [
    [-7.1, 2.1],
    [-7.1, 5.6],
    [-2.0, 5.8],
    [6.8, 5.8],
    [6.8, 2.2],
  ] as const) {
    const rBollard = createGardenBollardLamp(mats.base.darkSteel, mats.sconceGlow)
    rBollard.position.set(bx, 0.08, bz)
    l3.add(rBollard)
  }
  for (const [lx, lz] of [
    [-4.8, -3.0], // Home Office
    [-0.8, -3.0], // Storage
    [4.4, -3.5],  // Home Gym
    [2.0, -0.4],  // Stair Lobby
  ] as const) {
    const dl = createCeilingDownlight(mats.base.darkSteel, mats.sconceGlow, 0.16)
    dl.position.set(lx, h3 - 0.03, lz)
    l3.add(dl)
  }

  // =========================================================================
  // HIGH-SRI COOL-ROOF PITCHED TROPICAL ROOF + 11.0 kWp SOLAR ARRAY + ROOFTOP WATER TANKS
  // =========================================================================
  const roofAndSolarGroup = new THREE.Group()
  roofAndSolarGroup.name = 'rumah1001:cool-roof-solar'
  roofAndSolarGroup.position.y = 10.7

  // High-SRI light warm-grey Twinwall uPVC cool roof covering L3 rooms + Stairwell Lobby cleanly
  const mainPitchedRoof = createSlopedTropicalRoof({
    width: 17.8,
    depth: 8.4,
    peakHeight: 2.2,
    roofMaterial: mats.coolRoof,
    trimMaterial: mats.base.darkSteel,
    soffitMaterial: mats.woodPlank,
    gableMaterial: mats.plasterTextured,
  })
  mainPitchedRoof.position.set(0, 0, -2.2)
  roofAndSolarGroup.add(mainPitchedRoof)

  // 20 × 550 Wp (11.0 kWp) Solar Array gleaming cleanly against the light Cool Roof (~38-42 kWh/day)!
  const solarArray = createSolarPanelArray({
    cols: 10,
    rows: 2,
    tiltDeg: 25,
  })
  solarArray.position.set(0, 1.18, 0.1)
  roofAndSolarGroup.add(solarArray)

  // Integrated Elevated Concrete Rooftop Water Tank Platform (`Dak Toren 2 × 1,050 L Stainless 304`)
  // Positioned cleanly on rear-east utility deck directly above the vertical L1->L2->L3 wet plumbing shaft
  // with ZERO shadowing on the front-facing 11.0 kWp solar array!
  const waterTankPlatform = createRoofWaterTankPlatform(mats)
  waterTankPlatform.position.set(6.45, 0, -4.65)
  roofAndSolarGroup.add(waterTankPlatform)

  // Downspouts tucked neatly against the flush architectural corners (`X = ±8.06`)
  const downspoutCoords: Array<[number, number]> = [
    [-8.06, -5.62],
    [8.06, -5.62],
    [-8.06, 6.72],
    [8.06, 6.72],
  ]
  for (const [dx, dz] of downspoutCoords) {
    const pipe = createRainDownspout(10.6, mats.base.darkSteel)
    pipe.position.set(dx, -10.5, dz)
    roofAndSolarGroup.add(pipe)
  }

  return {
    secondFloorGroup,
    thirdFloorGroup,
    roofAndSolarGroup,
  }
}
