import * as THREE from 'three'
import { createSlopedTropicalRoof } from './architecturalDetails'
import type { TropicalHouseMaterials } from './siteAndGroundFloor'

/**
 * Detailed architectural interior furnishings, Indonesian home amenities,
 * front yard coffee gazebo, indoor/outdoor inverter AC (HVAC) units, and
 * monsoon rain simulation helpers for Rumah 1001.
 */

/**
 * Creates a detailed multi-cushion tropical sofa with wooden base legs,
 * armrests, seat cushions, backrest cushions, and accent throw pillows.
 */
export function createDetailedSofa(
  mats: TropicalHouseMaterials,
  width = 2.8,
  fabricMat: THREE.Material = mats.fabricSoft,
  accentHex = 0x0f766e,
): THREE.Group {
  const sofa = new THREE.Group()
  const pillowMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: 0.85,
  })

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.14, 0.92),
    mats.woodPlank,
  )
  base.position.y = 0.2
  base.castShadow = true
  sofa.add(base)

  const legGeo = new THREE.CylinderGeometry(0.032, 0.025, 0.14, 8)
  for (const lx of [-width / 2 + 0.12, width / 2 - 0.12]) {
    for (const lz of [-0.36, 0.36]) {
      const leg = new THREE.Mesh(legGeo, mats.base.darkSteel)
      leg.position.set(lx, 0.07, lz)
      sofa.add(leg)
    }
  }

  const cushions = width > 2.2 ? 3 : 2
  const innerW = width - 0.32
  const seatW = innerW / cushions - 0.03
  for (let i = 0; i < cushions; i++) {
    const cx = -innerW / 2 + (innerW / cushions) * (i + 0.5)
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(seatW, 0.18, 0.78),
      fabricMat,
    )
    seat.position.set(cx, 0.36, 0.05)
    seat.castShadow = true
    sofa.add(seat)

    const back = new THREE.Mesh(
      new THREE.BoxGeometry(seatW, 0.42, 0.18),
      fabricMat,
    )
    back.position.set(cx, 0.62, -0.3)
    back.rotation.x = -0.12
    back.castShadow = true
    sofa.add(back)
  }

  const backFrame = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.58, 0.12),
    fabricMat,
  )
  backFrame.position.set(0, 0.54, -0.41)
  backFrame.castShadow = true
  sofa.add(backFrame)

  for (const ax of [-width / 2 + 0.08, width / 2 - 0.08]) {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.44, 0.9),
      fabricMat,
    )
    arm.position.set(ax, 0.46, 0)
    arm.castShadow = true
    sofa.add(arm)
  }

  for (const px of [-width / 2 + 0.34, width / 2 - 0.34]) {
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.28, 0.1),
      pillowMat,
    )
    pillow.position.set(px, 0.58, -0.16)
    pillow.rotation.y = px < 0 ? 0.35 : -0.35
    pillow.rotation.x = -0.2
    sofa.add(pillow)
  }

  return sofa
}

/**
 * Creates a detailed wooden dining table with legs, 6 matching chairs, and table centerpiece.
 */
export function createDetailedDiningSet(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const group = new THREE.Group()

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.07, 1.02),
    mats.woodPlank,
  )
  top.position.y = 0.76
  top.castShadow = true
  top.receiveShadow = true
  group.add(top)

  const legGeo = new THREE.BoxGeometry(0.07, 0.74, 0.07)
  for (const lx of [-0.92, 0.92]) {
    for (const lz of [-0.38, 0.38]) {
      const leg = new THREE.Mesh(legGeo, mats.base.darkSteel)
      leg.position.set(lx, 0.37, lz)
      group.add(leg)
    }
  }

  // Table centerpiece vase
  const vase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.1, 0.22, 10),
    mats.ceramicWhite,
  )
  vase.position.y = 0.9
  group.add(vase)

  const makeChair = () => {
    const chair = new THREE.Group()
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.05, 0.44),
      mats.woodPlank,
    )
    seat.position.y = 0.45
    chair.add(seat)

    const back = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.42, 0.05),
      mats.woodPlank,
    )
    back.position.set(0, 0.68, -0.2)
    chair.add(back)

    const cLegGeo = new THREE.BoxGeometry(0.04, 0.44, 0.04)
    for (const cx of [-0.18, 0.18]) {
      for (const cz of [-0.18, 0.18]) {
        const l = new THREE.Mesh(cLegGeo, mats.base.darkSteel)
        l.position.set(cx, 0.22, cz)
        chair.add(l)
      }
    }
    return chair
  }

  for (const cx of [-0.66, 0, 0.66]) {
    const northChair = makeChair()
    northChair.position.set(cx, 0, -0.68)
    group.add(northChair)

    const southChair = makeChair()
    southChair.rotation.y = Math.PI
    southChair.position.set(cx, 0, 0.68)
    group.add(southChair)
  }

  return group
}

/**
 * Creates a detailed L-shaped Indonesian kitchen with cooktop, stainless range
 * hood chimney, sink with faucet, upper wood cabinets, double-door fridge,
 * and an island counter with 3 bar stools.
 */
export function createDetailedKitchen(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const group = new THREE.Group()

  // Rear counter along Z = -5.02 with SINK directly under the rear window (`X = -5.4`) overlooking the backyard!
  const baseRear = new THREE.Mesh(
    new THREE.BoxGeometry(3.9, 0.84, 0.64),
    mats.woodPlank,
  )
  baseRear.position.set(-5.7, 0.42, -5.02)
  baseRear.castShadow = true
  group.add(baseRear)

  const topRear = new THREE.Mesh(
    new THREE.BoxGeometry(3.96, 0.06, 0.68),
    mats.andesite,
  )
  topRear.position.set(-5.7, 0.87, -5.0)
  group.add(topRear)

  const baseSide = new THREE.Mesh(
    new THREE.BoxGeometry(0.64, 0.84, 2.5),
    mats.woodPlank,
  )
  baseSide.position.set(-7.35, 0.42, -3.5)
  group.add(baseSide)

  const topSide = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.06, 2.56),
    mats.andesite,
  )
  topSide.position.set(-7.33, 0.87, -3.5)
  group.add(topSide)

  // Stainless sink & faucet placed cleanly UNDER the rear window (`X = -5.4`) — unobstructed garden view!
  const sink = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.04, 0.46),
    mats.grateSteel,
  )
  sink.position.set(-5.4, 0.91, -5.0)
  group.add(sink)

  const faucetStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8),
    mats.ceramicWhite,
  )
  faucetStem.position.set(-5.4, 1.06, -5.24)
  group.add(faucetStem)

  // Cooktop & stainless range hood placed on the SOLID rear-left corner (`X = -7.05`) — ZERO window occlusion!
  const cooktop = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.025, 0.5),
    mats.base.darkSteel,
  )
  cooktop.position.set(-7.05, 0.91, -5.0)
  group.add(cooktop)

  const hoodBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.12, 0.54),
    mats.grateSteel,
  )
  hoodBase.position.set(-7.05, 1.88, -5.04)
  group.add(hoodBase)

  const hoodFlue = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 1.32, 0.26),
    mats.grateSteel,
  )
  hoodFlue.position.set(-7.05, 2.58, -5.16)
  group.add(hoodFlue)

  // Upper pantry cabinet tucked cleanly on solid wall above fridge (`X = -3.35`)
  const upperCab = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.72, 0.58),
    mats.woodPlank,
  )
  upperCab.position.set(-3.35, 2.48, -4.96)
  group.add(upperCab)

  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 1.98, 0.82),
    mats.base.darkSteel,
  )
  fridge.position.set(-3.35, 0.99, -4.9)
  fridge.castShadow = true
  group.add(fridge)

  for (const hx of [-3.42, -3.28]) {
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.72, 8),
      mats.ceramicWhite,
    )
    handle.position.set(hx, 1.28, -4.46)
    group.add(handle)
  }

  // Standard Indonesian kitchen electric appliances: Built-in Microwave, Rice Cooker & Bottom-Load Water Dispenser
  const microwave = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.34, 0.4),
    mats.base.darkSteel,
  )
  microwave.position.set(-7.32, 1.08, -2.55)
  group.add(microwave)

  const microGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.22, 0.28),
    mats.screenGlow,
  )
  microGlass.position.set(-7.03, 1.08, -2.58)
  group.add(microGlass)

  const riceCooker = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.15, 0.24, 14),
    mats.ceramicWhite,
  )
  riceCooker.position.set(-4.35, 1.02, -5.0)
  group.add(riceCooker)

  const dispenser = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 1.08, 0.38),
    mats.ceramicWhite,
  )
  dispenser.position.set(-7.35, 0.54, -1.85)
  dispenser.castShadow = true
  group.add(dispenser)

  const dispenserPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.28, 0.26),
    mats.base.darkSteel,
  )
  dispenserPanel.position.set(-7.16, 0.82, -1.85)
  group.add(dispenserPanel)

  // Kitchen island bar with generous 1.05m chef circulation aisle & 3 bar stools
  const islandBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.86, 0.68),
    mats.woodPlank,
  )
  islandBase.position.set(-5.05, 0.43, -3.5)
  islandBase.castShadow = true
  group.add(islandBase)

  const islandTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.98, 0.06, 0.82),
    mats.andesite,
  )
  islandTop.position.set(-5.05, 0.89, -3.45)
  group.add(islandTop)

  for (const sx of [-5.65, -5.05, -4.45]) {
    const stoolSeat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.15, 0.06, 12),
      mats.fabricSoft,
    )
    stoolSeat.position.set(sx, 0.64, -2.92)
    group.add(stoolSeat)

    const stoolStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.13, 0.62, 10),
      mats.base.darkSteel,
    )
    stoolStem.position.set(sx, 0.31, -2.92)
    group.add(stoolStem)
  }

  return group
}

/**
 * Creates a detailed front-loading washer + dryer laundry station with
 * porthole glass doors, utility sink, overhead shelf, and drying rack.
 */
export function createDetailedLaundry(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const group = new THREE.Group()

  // Stacked washer + dryer (`X = 3.85`) and folding counter + sink (`X = 4.3..6.2`) —
  // leaving a wide 1.4m unobstructed walkway straight out through `Pintu Servis Belakang` (`X = 7.15`)!
  const addFrontLoader = (y: number) => {
    const unit = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.85, 0.66),
      mats.ceramicWhite,
    )
    unit.position.set(3.85, y, -4.95)
    unit.castShadow = true
    group.add(unit)

    const doorRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.21, 0.035, 10, 20),
      mats.base.darkSteel,
    )
    doorRing.position.set(3.85, y - 0.02, -4.6)
    group.add(doorRing)
  }

  addFrontLoader(0.43)
  addFrontLoader(1.32)

  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.86, 0.68),
    mats.woodPlank,
  )
  counter.position.set(5.25, 0.43, -4.95)
  group.add(counter)

  const sink = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.05, 0.44),
    mats.grateSteel,
  )
  sink.position.set(5.65, 0.88, -4.95)
  group.add(sink)

  const shelf = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.06, 0.34),
    mats.woodPlank,
  )
  shelf.position.set(5.25, 1.92, -5.18)
  group.add(shelf)

  const rackFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.04, 0.56),
    mats.grateSteel,
  )
  rackFrame.position.set(5.35, 1.05, -2.85)
  group.add(rackFrame)

  for (const rx of [4.85, 5.85]) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 1.05, 8),
      mats.grateSteel,
    )
    leg.position.set(rx, 0.52, -2.85)
    group.add(leg)
  }

  return group
}

/**
 * Creates a potted indoor tropical plant (Fiddle-leaf fig / Monstera).
 */
export function createIndoorPlant(
  mats: TropicalHouseMaterials,
  scale = 1,
): THREE.Group {
  const plant = new THREE.Group()
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2 * scale, 0.15 * scale, 0.36 * scale, 12),
    mats.ceramicWhite,
  )
  pot.position.y = 0.18 * scale
  plant.add(pot)

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025 * scale, 0.03 * scale, 0.65 * scale, 6),
    mats.base.warmTimber,
  )
  stem.position.y = 0.56 * scale
  plant.add(stem)

  for (let i = 0; i < 4; i++) {
    const leaf = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.19 * scale, 1),
      mats.foliage,
    )
    const ang = (Math.PI / 2) * i
    leaf.position.set(
      Math.cos(ang) * 0.14 * scale,
      (0.82 + (i % 2) * 0.16) * scale,
      Math.sin(ang) * 0.14 * scale,
    )
    leaf.scale.set(1.2, 0.75, 1.2)
    plant.add(leaf)
  }
  return plant
}

/**
 * Creates an interior standing floor lamp with warm shade glow.
 */
export function createFloorLamp(mats: TropicalHouseMaterials): THREE.Group {
  const lamp = new THREE.Group()
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, 0.04, 12),
    mats.base.darkSteel,
  )
  base.position.y = 0.02
  lamp.add(base)

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8),
    mats.base.darkSteel,
  )
  pole.position.y = 0.76
  lamp.add(pole)

  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 0.28, 14),
    mats.sconceGlow,
  )
  shade.position.y = 1.52
  lamp.add(shade)
  return lamp
}

/**
 * Creates a cozy Indonesian tropical-modern Front Yard Coffee Gazebo
 * (`Gazebo Santai & Ngopi`) with raised teak deck, High-SRI cool-roof pitched
 * canopy, warm hanging lantern, cushioned L-bench, and coffee table with mugs.
 */
export function createFrontGazebo(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const gazebo = new THREE.Group()
  gazebo.name = 'frontyard:coffee-gazebo'

  const stoneBase = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.22, 4.0),
    mats.andesite,
  )
  stoneBase.position.y = 0.11
  stoneBase.receiveShadow = true
  gazebo.add(stoneBase)

  const teakDeck = new THREE.Mesh(
    new THREE.BoxGeometry(4.55, 0.1, 3.75),
    mats.woodPlank,
  )
  teakDeck.position.y = 0.27
  teakDeck.receiveShadow = true
  gazebo.add(teakDeck)

  // Wide welcoming entry steps on WEST (-X, straight onto Covered Arrival Walkway!)
  // AND NORTH (-Z, straight toward the Covered Front Porch & Main House Door — zero detour in rain!)
  const westWalkwayStep = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.14, 2.4),
    mats.andesite,
  )
  westWalkwayStep.position.set(-2.55, 0.07, 0)
  gazebo.add(westWalkwayStep)

  const northHouseStep = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.14, 0.55),
    mats.andesite,
  )
  northHouseStep.position.set(-0.35, 0.07, -2.18)
  gazebo.add(northHouseStep)

  for (const px of [-2.05, 2.05]) {
    for (const pz of [-1.65, 1.65]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 2.55, 0.18),
        mats.woodPlank,
      )
      post.position.set(px, 0.32 + 1.275, pz)
      post.castShadow = true
      gazebo.add(post)
    }
  }

  // Low breathable Indonesian teak handrail balustrades ONLY on outer East (+X) & South (+Z) garden edges —
  // leaving BOTH West (-X, Walkway) and North (-Z, House Entry) 100% OPEN & UNOBSTRUCTED!
  const southRail = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 0.07, 0.09),
    mats.woodPlank,
  )
  southRail.position.set(0, 0.92, 1.65)
  gazebo.add(southRail)
  for (let i = -5; i <= 5; i++) {
    const bal = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.58, 0.045),
      mats.base.warmTimber,
    )
    bal.position.set(i * 0.34, 0.62, 1.65)
    gazebo.add(bal)
  }

  const rightRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.07, 3.2),
    mats.woodPlank,
  )
  rightRail.position.set(2.05, 0.92, 0)
  gazebo.add(rightRail)
  for (let i = -4; i <= 4; i++) {
    const bal = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.58, 0.045),
      mats.base.warmTimber,
    )
    bal.position.set(2.05, 0.62, i * 0.34)
    gazebo.add(bal)
  }

  // Helper building a refined Indonesian solid teak slatted garden bench (`Bangku Kayu Jati`)
  const createTeakBench = (benchW: number): THREE.Group => {
    const bench = new THREE.Group()
    // 4 solid teak legs
    for (const lx of [-benchW / 2 + 0.1, benchW / 2 - 0.1]) {
      for (const lz of [-0.24, 0.24]) {
        const leg = new THREE.Mesh(
          new THREE.BoxGeometry(0.07, 0.44, 0.07),
          mats.base.warmTimber,
        )
        leg.position.set(lx, 0.22, lz)
        leg.castShadow = true
        bench.add(leg)
      }
      // Solid teak side armrests
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.06, 0.58),
        mats.woodPlank,
      )
      arm.position.set(lx, 0.64, 0)
      bench.add(arm)
      const armPost = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.22, 0.06),
        mats.base.warmTimber,
      )
      armPost.position.set(lx, 0.53, 0.24)
      bench.add(armPost)
      const backPost = new THREE.Mesh(
        new THREE.BoxGeometry(0.065, 0.52, 0.065),
        mats.base.warmTimber,
      )
      backPost.position.set(lx, 0.68, -0.25)
      backPost.rotation.x = -0.14
      bench.add(backPost)
    }

    // Slatted teak wood seat planks (4 crisp horizontal wood slats)
    for (let s = 0; s < 4; s++) {
      const slat = new THREE.Mesh(
        new THREE.BoxGeometry(benchW - 0.06, 0.045, 0.11),
        mats.woodPlank,
      )
      slat.position.set(0, 0.44, -0.2 + s * 0.135)
      slat.castShadow = true
      bench.add(slat)
    }

    // Slatted teak wood backrest (3 angled ergonomic horizontal wood slats)
    for (let b = 0; b < 3; b++) {
      const backSlat = new THREE.Mesh(
        new THREE.BoxGeometry(benchW - 0.12, 0.095, 0.038),
        mats.woodPlank,
      )
      backSlat.position.set(0, 0.62 + b * 0.14, -0.27 - b * 0.02)
      backSlat.rotation.x = -0.14
      backSlat.castShadow = true
      bench.add(backSlat)
    }

    return bench
  }

  // Ergonomic open-entry solid teak wood seating tucked neatly along the South (+Z) & East (+X) sides,
  // keeping BOTH West (Walkway) and North (House Entry) completely wide open for effortless rain-safe access!
  const southBench = createTeakBench(2.45)
  southBench.rotation.y = Math.PI
  southBench.position.set(-0.2, 0.32, 1.05)
  gazebo.add(southBench)

  const eastBench = createTeakBench(2.15)
  eastBench.rotation.y = -Math.PI / 2
  eastBench.position.set(1.38, 0.32, -0.15)
  gazebo.add(eastBench)

  // Solid Teak Coffee Table (`Meja Kopi Kayu Jati`) centered cleanly within reach of both teak benches
  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.065, 0.86),
    mats.woodPlank,
  )
  tableTop.position.set(-0.15, 0.32 + 0.52, -0.1)
  tableTop.castShadow = true
  gazebo.add(tableTop)

  const tableShelf = new THREE.Mesh(
    new THREE.BoxGeometry(1.24, 0.04, 0.68),
    mats.base.warmTimber,
  )
  tableShelf.position.set(-0.15, 0.32 + 0.2, -0.1)
  gazebo.add(tableShelf)

  for (const tlx of [-0.76, 0.46]) {
    for (const tlz of [-0.45, 0.25]) {
      const tLeg = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.52, 0.07),
        mats.base.warmTimber,
      )
      tLeg.position.set(tlx, 0.32 + 0.26, tlz)
      gazebo.add(tLeg)
    }
  }

  // Coffee serving tray, teapot & ceramic coffee mugs on the teak table
  const tray = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.03, 0.36),
    mats.base.darkSteel,
  )
  tray.position.set(-0.15, 0.32 + 0.565, -0.1)
  gazebo.add(tray)

  const teapot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.085, 0.16, 12),
    mats.terracotta,
  )
  teapot.position.set(-0.29, 0.32 + 0.66, -0.1)
  gazebo.add(teapot)

  for (const [mx, mz] of [
    [-0.07, -0.18],
    [-0.07, -0.02],
    [0.07, -0.1],
  ] as const) {
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.038, 0.085, 10),
      mats.ceramicWhite,
    )
    mug.position.set(mx, 0.32 + 0.625, mz)
    gazebo.add(mug)
  }

  const roof = createSlopedTropicalRoof({
    width: 5.8,
    depth: 5.0,
    peakHeight: 1.08,
    roofMaterial: mats.coolRoof,
    trimMaterial: mats.base.darkSteel,
    soffitMaterial: mats.woodPlank,
  })
  roof.position.y = 2.86
  gazebo.add(roof)

  const pendant = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.22, 0.26, 14),
    mats.sconceGlow,
  )
  pendant.position.set(-0.1, 2.52, 0)
  gazebo.add(pendant)

  return gazebo
}

/**
 * Creates a detailed indoor wall-mounted inverter AC split unit (`AC Split`).
 */
export function createIndoorAcUnit(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const ac = new THREE.Group()
  ac.name = 'mep:indoor-ac-unit'

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.28, 0.22),
    mats.ceramicWhite,
  )
  body.castShadow = true
  ac.add(body)

  const vent = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.055, 0.04),
    mats.base.darkSteel,
  )
  vent.position.set(0, -0.09, 0.1)
  ac.add(vent)

  const led = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.02, 0.02),
    mats.solarLed,
  )
  led.position.set(0.36, 0.04, 0.11)
  ac.add(led)

  return ac
}

/**
 * Creates a weather-protected Multi-Split / VRF Inverter Outdoor AC Condenser
 * deck (`Balkon Servis Outdoor AC`) with fan grilles and cool-roof rain hood.
 */
export function createOutdoorAcDeck(
  mats: TropicalHouseMaterials,
  unitCount: 1 | 2 = 2,
): THREE.Group {
  const deck = new THREE.Group()
  deck.name = 'mep:outdoor-ac-deck'

  const deckW = unitCount === 2 ? 2.45 : 1.35

  const ledge = new THREE.Mesh(
    new THREE.BoxGeometry(deckW, 0.1, 0.78),
    mats.grateSteel,
  )
  ledge.castShadow = true
  deck.add(ledge)

  const rainHood = new THREE.Mesh(
    new THREE.BoxGeometry(deckW + 0.16, 0.08, 0.92),
    mats.coolRoof,
  )
  rainHood.position.set(0, 1.38, 0.06)
  rainHood.rotation.x = THREE.MathUtils.degToRad(8)
  rainHood.castShadow = true
  deck.add(rainHood)

  const offsets = unitCount === 2 ? [-0.58, 0.58] : [0]
  for (const ux of offsets) {
    const cabinet = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.92, 0.42),
      mats.ceramicWhite,
    )
    cabinet.position.set(ux, 0.52, -0.04)
    cabinet.castShadow = true
    deck.add(cabinet)

    const fanGrille = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.04, 18),
      mats.base.darkSteel,
    )
    fanGrille.rotation.x = Math.PI / 2
    fanGrille.position.set(ux - 0.12, 0.52, 0.17)
    deck.add(fanGrille)

    const fanHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12),
      mats.grateSteel,
    )
    fanHub.rotation.x = Math.PI / 2
    fanHub.position.set(ux - 0.12, 0.52, 0.18)
    deck.add(fanHub)
  }

  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(deckW, 0.06, 0.06),
    mats.base.darkSteel,
  )
  rail.position.set(0, 0.95, 0.36)
  deck.add(rail)

  return deck
}

/**
 * Creates a detailed home gym equipment ensemble (treadmill, steel squat rack
 * with loaded barbell, adjustable bench, dumbbell rack).
 */
export function createDetailedGymEquipment(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const gym = new THREE.Group()

  // Cushioned rubber gym mat neatly fitted inside L3 Home Gym (`X: +0.8..+7.6, Z: -5.3..-1.9`)
  const floorMat = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 0.04, 3.1),
    mats.fabricDark,
  )
  floorMat.position.set(4.3, 0.02, -3.55)
  gym.add(floorMat)

  // Motorized treadmill tucked neatly at rear-left of gym (clear of entry door at `X = 1.7, Z = -1.65`)
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.16, 1.95),
    mats.base.darkSteel,
  )
  deck.position.set(2.9, 0.1, -3.55)
  gym.add(deck)

  for (const tx of [2.48, 3.32]) {
    const upright = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.18, 0.08),
      mats.grateSteel,
    )
    upright.position.set(tx, 0.65, -2.68)
    gym.add(upright)
  }

  const consolePanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.34, 0.24),
    mats.screenGlow,
  )
  consolePanel.position.set(2.9, 1.24, -2.66)
  consolePanel.rotation.x = -0.35
  gym.add(consolePanel)

  // Steel power squat rack + barbell along rear wall
  const postGeo = new THREE.BoxGeometry(0.08, 2.2, 0.08)
  for (const rx of [5.1, 6.4]) {
    for (const rz of [-4.95, -3.85]) {
      const post = new THREE.Mesh(postGeo, mats.base.darkSteel)
      post.position.set(rx, 1.1, rz)
      post.castShadow = true
      gym.add(post)
    }
  }
  const topBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 0.08, 0.08),
    mats.base.darkSteel,
  )
  topBar.position.set(5.75, 2.18, -3.85)
  gym.add(topBar)

  const barbell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 2.1, 10),
    mats.ceramicWhite,
  )
  barbell.rotation.z = Math.PI / 2
  barbell.position.set(5.75, 1.32, -3.9)
  gym.add(barbell)

  const plateGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16)
  for (const px of [4.85, 4.93, 6.57, 6.65]) {
    const plate = new THREE.Mesh(plateGeo, mats.terracotta)
    plate.rotation.z = Math.PI / 2
    plate.position.set(px, 1.32, -3.9)
    gym.add(plate)
  }

  // Adjustable weight bench
  const benchPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.1, 1.28),
    mats.terracotta,
  )
  benchPad.position.set(5.75, 0.48, -2.85)
  gym.add(benchPad)

  const benchLegs = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.44, 0.88),
    mats.base.darkSteel,
  )
  benchLegs.position.set(5.75, 0.22, -2.85)
  gym.add(benchLegs)

  // Dumbbell rack along right wall + full-height wall mirror along left solid partition (`X = 0.72`)
  const dbRack = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.78, 1.8),
    mats.base.darkSteel,
  )
  dbRack.position.set(7.25, 0.39, -3.5)
  gym.add(dbRack)

  const gymMirror = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 2.05, 2.85),
    mats.base.glass,
  )
  gymMirror.position.set(0.72, 1.25, -3.6)
  gym.add(gymMirror)

  return gym
}

/**
 * Creates a detailed Home Office setup (executive wood desk, dual monitors,
 * ergonomic chair, tall bookcase, and indoor plant).
 */
export function createDetailedHomeOffice(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const office = new THREE.Group()

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.07, 0.96),
    mats.woodPlank,
  )
  deskTop.position.set(-4.8, 0.76, -2.65)
  deskTop.castShadow = true
  office.add(deskTop)

  for (const lx of [-5.98, -3.62]) {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.74, 0.86),
      mats.base.darkSteel,
    )
    frame.position.set(lx, 0.37, -2.65)
    office.add(frame)
  }

  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.015, 0.42),
    mats.fabricDark,
  )
  deskMat.position.set(-4.8, 0.805, -2.52)
  office.add(deskMat)

  for (const [mx, rot] of [
    [-5.22, 0.14],
    [-4.38, -0.14],
  ] as const) {
    const mon = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.42, 0.04),
      mats.screenGlow,
    )
    mon.position.set(mx, 1.12, -2.88)
    mon.rotation.y = rot
    office.add(mon)

    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.28, 0.06),
      mats.base.darkSteel,
    )
    stand.position.set(mx, 0.9, -2.92)
    office.add(stand)
  }

  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.08, 0.54),
    mats.fabricDark,
  )
  seat.position.set(-4.8, 0.48, -3.55)
  office.add(seat)

  const backrest = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.68, 0.08),
    mats.fabricDark,
  )
  backrest.position.set(-4.8, 0.86, -3.8)
  office.add(backrest)

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.28, 0.44, 10),
    mats.base.darkSteel,
  )
  pedestal.position.set(-4.8, 0.22, -3.55)
  office.add(pedestal)

  // Tall teak bookcase placed cleanly along the solid right interior wall (`X = -2.48`) —
  // leaving the Home Office rear panoramic window (`Z = -5.55`) 100% unobstructed!
  const bookcase = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 2.25, 2.85),
    mats.woodPlank,
  )
  bookcase.position.set(-2.48, 1.12, -3.2)
  bookcase.castShadow = true
  office.add(bookcase)

  const plant = createIndoorPlant(mats, 1.15)
  plant.position.set(-7.1, 0, -4.8)
  office.add(plant)

  return office
}

/**
 * Handle returned by {@link createMinimalistKoiPond} for frame animation and cleanup.
 */
export interface AnimatedKoiPond {
  group: THREE.Group
  update: (elapsedSec: number) => void
  dispose: () => void
}

/**
 * Creates a minimalist Indonesian Koi Fish Pond (`Kolam Ikan Koi Minimalis`)
 * sized for the courtyard pocket between the ART Pavilion and Hybrid Power
 * House: raised Andesite stone coping rim, dark stone basin, glossy translucent
 * water plane, rear stone waterfall wall with stainless water-blade spout,
 * floating lily pads, and 6 smoothly swimming animated Koi fish.
 */
export function createMinimalistKoiPond(
  mats: TropicalHouseMaterials,
): AnimatedKoiPond {
  const pond = new THREE.Group()
  pond.name = 'backyard:minimalist-koi-pond'

  const w = 4.1
  const d = 3.1
  const rimH = 0.44
  const rimT = 0.24

  // Dark slate basin floor so koi fish stand out clearly
  const basinMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.9,
  })
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    transparent: true,
    opacity: 0.56,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  })
  const cascadeMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.65,
    roughness: 0.12,
    clearcoat: 1.0,
  })
  const koiColors = [0xf97316, 0xf8fafc, 0xef4444, 0xfbbf24, 0xf97316, 0xf8fafc]
  const koiMats = koiColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 }),
  )

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(w - rimT * 2, 0.08, d - rimT * 2),
    basinMat,
  )
  floor.position.y = 0.04
  pond.add(floor)

  // Raised natural Andesite perimeter curb walls (`bibir kolam minimalis`)
  const frontRim = new THREE.Mesh(
    new THREE.BoxGeometry(w, rimH, rimT),
    mats.andesite,
  )
  frontRim.position.set(0, rimH / 2, d / 2 - rimT / 2)
  frontRim.castShadow = true
  frontRim.receiveShadow = true
  pond.add(frontRim)

  const backRim = frontRim.clone()
  backRim.position.z = -d / 2 + rimT / 2
  pond.add(backRim)

  const leftRim = new THREE.Mesh(
    new THREE.BoxGeometry(rimT, rimH, d - rimT * 2),
    mats.andesite,
  )
  leftRim.position.set(-w / 2 + rimT / 2, rimH / 2, 0)
  leftRim.castShadow = true
  leftRim.receiveShadow = true
  pond.add(leftRim)

  const rightRim = leftRim.clone()
  rightRim.position.x = w / 2 - rimT / 2
  pond.add(rightRim)

  // Sleek dark-steel coping trim along the pond rim
  const frontCap = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.06, 0.04, rimT + 0.04),
    mats.base.darkSteel,
  )
  frontCap.position.set(0, rimH + 0.02, d / 2 - rimT / 2)
  pond.add(frontCap)

  // Minimalist rear Andesite stone waterfall feature wall (`dinding air terjun minimalis`)
  const waterfallWall = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 1.38, 0.28),
    mats.andesite,
  )
  waterfallWall.position.set(0, 0.69, -d / 2 + 0.06)
  waterfallWall.castShadow = true
  waterfallWall.receiveShadow = true
  pond.add(waterfallWall)

  const waterfallCap = new THREE.Mesh(
    new THREE.BoxGeometry(2.45, 0.06, 0.34),
    mats.base.darkSteel,
  )
  waterfallCap.position.set(0, 1.4, -d / 2 + 0.06)
  pond.add(waterfallCap)

  // Stainless steel water-blade spillway + falling clear water sheet
  const spillway = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.05, 0.24),
    mats.ceramicWhite,
  )
  spillway.position.set(0, 1.06, -d / 2 + 0.26)
  pond.add(spillway)

  const waterSheet = new THREE.Mesh(
    new THREE.BoxGeometry(1.08, 0.72, 0.035),
    cascadeMat,
  )
  waterSheet.position.set(0, 0.7, -d / 2 + 0.36)
  pond.add(waterSheet)

  // Shimmering pond water surface
  const waterSurface = new THREE.Mesh(
    new THREE.BoxGeometry(w - rimT * 2 + 0.04, 0.04, d - rimT * 2 + 0.04),
    waterMat,
  )
  waterSurface.position.y = 0.34
  pond.add(waterSurface)

  // Decorative floating green water-lily pads in corners
  const padGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.015, 14)
  for (const [px, pz, scale] of [
    [-1.25, -0.75, 1.0],
    [-1.0, -0.95, 0.75],
    [1.22, 0.72, 1.05],
    [1.02, 0.92, 0.7],
  ] as const) {
    const pad = new THREE.Mesh(padGeo, mats.foliageLight)
    pad.scale.setScalar(scale)
    pad.position.set(px, 0.37, pz)
    pond.add(pad)
  }

  // 6 Animated Koi Fish swimming gently beneath the water surface
  interface KoiEntry {
    fish: THREE.Group
    rx: number
    rz: number
    speed: number
    phase: number
    y: number
  }
  const koiList: KoiEntry[] = []

  for (let i = 0; i < 6; i++) {
    const fish = new THREE.Group()
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.042, 0.16, 4, 8),
      koiMats[i],
    )
    body.rotation.x = Math.PI / 2
    fish.add(body)

    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.1, 4),
      koiMats[i],
    )
    tail.rotation.x = Math.PI / 2
    tail.position.z = -0.14
    fish.add(tail)

    pond.add(fish)
    koiList.push({
      fish,
      rx: 0.75 + (i % 3) * 0.28,
      rz: 0.45 + (i % 2) * 0.35,
      speed: 0.38 + (i % 3) * 0.11,
      phase: i * 1.15,
      y: 0.22 + (i % 2) * 0.05,
    })
  }

  return {
    group: pond,
    update(elapsedSec: number) {
      for (const k of koiList) {
        const t = elapsedSec * k.speed + k.phase
        const x = Math.cos(t) * k.rx
        const z = Math.sin(t * 1.2) * k.rz
        const dx = -Math.sin(t) * k.rx * k.speed
        const dz = Math.cos(t * 1.2) * k.rz * k.speed * 1.2
        k.fish.position.set(x, k.y, z)
        k.fish.rotation.y = Math.atan2(dx, dz)
      }
      // Subtle shimmering waterfall pulse
      waterSheet.scale.x = 0.98 + Math.sin(elapsedSec * 7.5) * 0.02
    },
    dispose() {
      basinMat.dispose()
      waterMat.dispose()
      cascadeMat.dispose()
      for (const m of koiMats) m.dispose()
    },
  }
}

/**
 * Creates a modern Indonesian built-in *through-the-wall* anti-theft parcel
 * and mail drop box (`Kotak Paket Tanam Pagar Anti-Maling`, 52 cm × 104 cm × 48 cm):
 * - **Exterior street face (`+Z`):** Matte-black powder-coated steel vault,
 *   sloped rain hood, upper letter slot, middle tilt-out anti-fishing hopper
 *   door (`pintu jungkit anti-rogoh`) with brushed handle, smart bell/CCTV lens,
 *   and crisp backlit `PAKET & SURAT` plaque.
 * - **Interior compound face (`-Z`):** Full-height locked homeowner retrieval
 *   door with digital PIN smart-lock keypad so parcels are collected safely
 *   from inside the yard without opening the gate.
 */
export function createBuiltInParcelDropBox(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const box = new THREE.Group()
  box.name = 'fence:parcel-drop-box'

  const w = 0.56
  const h = 1.08
  const d = 0.48

  // Main matte-black 2mm galvanized steel through-the-wall vault body
  const vaultBody = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    mats.base.darkSteel,
  )
  vaultBody.position.y = h / 2
  vaultBody.castShadow = true
  vaultBody.receiveShadow = true
  box.add(vaultBody)

  // Flush perimeter stainless trim flanges on both street (+Z) and yard (-Z) faces
  const frontFlange = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.03),
    mats.grateSteel,
  )
  frontFlange.position.set(0, h / 2, d / 2 - 0.01)
  box.add(frontFlange)

  const backFlange = frontFlange.clone()
  backFlange.position.z = -d / 2 + 0.01
  box.add(backFlange)

  // --- EXTERIOR COURIER FACE (`+Z`) ---
  // Sloped weatherproof rain hood preventing monsoon water ingress
  const rainHood = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.14, 0.04, 0.2),
    mats.base.darkSteel,
  )
  rainHood.position.set(0, h + 0.04, d / 2 + 0.08)
  rainHood.rotation.x = THREE.MathUtils.degToRad(14)
  rainHood.castShadow = true
  box.add(rainHood)

  // Backlit "PAKET & SURAT" architectural sign
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.17),
    mats.parcelLabelMat,
  )
  signFace.position.set(0, h - 0.14, d / 2 + 0.018)
  box.add(signFace)

  // Upper mail / letter rain-flap slot (`36 cm × 4.5 cm`)
  const mailSlot = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.055, 0.035),
    mats.ceramicWhite,
  )
  mailSlot.position.set(0, h - 0.3, d / 2 + 0.02)
  box.add(mailSlot)

  // Middle anti-fishing tilt-out parcel hopper door (`42 cm × 28 cm`) with brushed steel handle
  const hopperDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.28, 0.04),
    mats.grateSteel,
  )
  hopperDoor.position.set(0, 0.56, d / 2 + 0.02)
  box.add(hopperDoor)

  const hopperHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.028, 0.045),
    mats.ceramicWhite,
  )
  hopperHandle.position.set(0, 0.65, d / 2 + 0.05)
  box.add(hopperHandle)

  // Smart CCTV delivery camera dot & green ready status LED
  const statusLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.022, 0.02),
    mats.solarLed,
  )
  statusLed.position.set(0.18, 0.35, d / 2 + 0.02)
  box.add(statusLed)

  const camLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10),
    mats.screenGlow,
  )
  camLens.rotation.x = Math.PI / 2
  camLens.position.set(-0.18, 0.35, d / 2 + 0.02)
  box.add(camLens)

  // --- INTERIOR HOMEOWNER RETRIEVAL FACE (`-Z`, inside yard!) ---
  const innerDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.86, 0.035),
    mats.grateSteel,
  )
  innerDoor.position.set(0, 0.52, -d / 2 - 0.015)
  box.add(innerDoor)

  const smartKeypad = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.16, 0.028),
    mats.screenGlow,
  )
  smartKeypad.position.set(0.14, 0.66, -d / 2 - 0.035)
  box.add(smartKeypad)

  const innerHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.2, 0.045),
    mats.ceramicWhite,
  )
  innerHandle.position.set(0.14, 0.45, -d / 2 - 0.045)
  box.add(innerHandle)

  return box
}

/**
 * Creates the Ground Water Tank (`GWT 3.000 L`) inspection manhole, dual FRP
 * 1054 water filter columns (`Tabung Filter Air`), and sheltered inverter
 * transfer/booster pump station placed along the exterior Laundry service wall.
 */
export function createGroundWaterStation(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const station = new THREE.Group()
  station.name = 'mep:ground-water-station'

  const stainlessMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ec,
    roughness: 0.28,
    metalness: 0.82,
  })
  const frpMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.42,
    metalness: 0.15,
  })

  // Raised anti-flood concrete utility pad (`2.2m × 1.15m`)
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.16, 2.35),
    mats.base.concrete,
  )
  pad.position.set(0, 0.08, 0)
  pad.receiveShadow = true
  station.add(pad)

  // Underground 3,000L Ground Water Tank (`GWT`) flush stainless manhole hatch
  const gwtFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.05, 0.76),
    mats.base.darkSteel,
  )
  gwtFrame.position.set(0.05, 0.17, 0.65)
  station.add(gwtFrame)

  const gwtHatch = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.035, 0.68),
    stainlessMat,
  )
  gwtHatch.position.set(0.05, 0.195, 0.65)
  station.add(gwtHatch)

  // Dual FRP 1054 Water Filter Columns (Silica Sand + Activated Carbon)
  for (const fz of [-0.85, -0.38]) {
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 1.32, 16),
      frpMat,
    )
    tank.position.set(0, 0.16 + 0.66, fz)
    tank.castShadow = true
    station.add(tank)

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      frpMat,
    )
    dome.position.set(0, 0.16 + 1.32, fz)
    station.add(dome)

    const valve = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.14, 0.18),
      mats.base.darkSteel,
    )
    valve.position.set(0, 0.16 + 1.5, fz)
    station.add(valve)
  }

  // Sheltered Inverter Transfer Pump & Pressure Tank cabinet
  const pumpBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.62, 0.56),
    mats.grateSteel,
  )
  pumpBox.position.set(0.02, 0.16 + 0.31, 0.05)
  pumpBox.castShadow = true
  station.add(pumpBox)

  // Protective Cool-Roof rain hood above the FRP filters & pump station
  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.08, 2.45),
    mats.coolRoof,
  )
  hood.position.set(0.05, 2.08, 0)
  hood.rotation.z = THREE.MathUtils.degToRad(-6)
  hood.castShadow = true
  station.add(hood)

  return station
}

/**
 * Creates an architecturally integrated Elevated Roof Water Tank Platform
 * (`Dak Toren Beton`) holding **2 × 1.050 L (2.100 L) Food-Grade Stainless
 * Steel 304 Water Tanks** (`Tandon Air Stainless`), complete with concrete
 * support slab, protective service railing, booster pump, and vertical supply
 * manifold aligned directly above the L1–L3 wet plumbing shaft.
 */
export function createRoofWaterTankPlatform(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const tower = new THREE.Group()
  tower.name = 'mep:roof-water-tank-platform'

  const stainlessMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.85,
  })
  const pipeMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.45,
    metalness: 0.6,
  })

  // Reinforced concrete support pedestal rising cleanly above the rear roof slope (`y = 0..1.25m`)
  const pedestal = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 1.25, 1.95),
    mats.andesite,
  )
  pedestal.position.y = 0.625
  pedestal.castShadow = true
  pedestal.receiveShadow = true
  tower.add(pedestal)

  // Top waterproof concrete tank deck (`y = 1.25..1.4m`)
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 0.16, 2.15),
    mats.base.concrete,
  )
  deck.position.y = 1.33
  deck.castShadow = true
  deck.receiveShadow = true
  tower.add(deck)

  // Low dark-steel perimeter safety curb & maintenance railing around the tanks
  for (const rz of [-1.02, 1.02]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(2.85, 0.05, 0.05),
      mats.base.darkSteel,
    )
    rail.position.set(0, 2.28, rz)
    tower.add(rail)
  }
  for (const rx of [-1.38, 1.38]) {
    const sideRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.05, 2.1),
      mats.base.darkSteel,
    )
    sideRail.position.set(rx, 2.28, 0)
    tower.add(sideRail)

    for (const rz of [-1.02, 1.02]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.9, 0.055),
        mats.base.darkSteel,
      )
      post.position.set(rx, 1.84, rz)
      tower.add(post)
    }
  }

  // 2 × 1.050 L Food-Grade Stainless Steel 304 Water Tanks (`Toren Stainless`)
  for (const tx of [-0.66, 0.66]) {
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.54, 0.24, 18),
      mats.base.darkSteel,
    )
    stand.position.set(tx, 1.53, 0)
    tower.add(stand)

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.52, 1.26, 22),
      stainlessMat,
    )
    body.position.set(tx, 1.65 + 0.63, 0)
    body.castShadow = true
    body.receiveShadow = true
    tower.add(body)

    // Ribbed structural reinforcement bands around the stainless tank
    for (const by of [1.95, 2.35, 2.75]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.528, 0.015, 8, 22),
        pipeMat,
      )
      ring.rotation.x = Math.PI / 2
      ring.position.set(tx, by, 0)
      tower.add(ring)
    }

    // Domed top & inspection hatch lid
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
      stainlessMat,
    )
    dome.position.set(tx, 2.9, 0)
    tower.add(dome)

    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.08, 14),
      mats.base.darkSteel,
    )
    lid.position.set(tx, 3.38, 0)
    tower.add(lid)
  }

  // Interconnecting supply header pipe + silent Inverter Booster Pump
  const manifold = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 1.65, 10),
    pipeMat,
  )
  manifold.rotation.z = Math.PI / 2
  manifold.position.set(0, 1.58, -0.68)
  tower.add(manifold)

  const boosterPump = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.32, 0.28),
    mats.grateSteel,
  )
  boosterPump.position.set(0, 1.57, 0.72)
  tower.add(boosterPump)

  // Vertical insulated main supply riser pipe descending down to the ground water station
  const riserPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 11.4, 10),
    pipeMat,
  )
  riserPipe.position.set(1.22, -4.15, -0.82)
  tower.add(riserPipe)

  return tower
}

/**
 * Creates a realistic Indonesian two-lane public asphalt street (`Jalan Raya Umum`)
 * running cleanly across the front of the compound (`Z = 18.95..30.6`, `64 m` span),
 * complete with paved sidewalk (`trotoar`), black-and-white painted concrete curb
 * (`kanstin`), sloped driveway & motorbike entrance aprons, roadside drain grates,
 * tall LED public streetlights (`Tiang PJU`), and corner street shade trees.
 */
export function createPublicFrontRoad(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const road = new THREE.Group()
  road.name = 'site:public-front-road'

  const spanW = 64.0

  // 1. Front Sidewalk (`Trotoar`, Z: 18.95..21.15)
  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(spanW, 0.16, 2.2),
    mats.paver,
  )
  sidewalk.position.set(0, 0.08, 20.05)
  sidewalk.receiveShadow = true
  road.add(sidewalk)

  // Indonesian alternating black-and-white concrete street curb (`kanstin hitam-putih`)
  const curbW = 1.6
  const curbCount = Math.floor(spanW / curbW)
  const curbGeo = new THREE.BoxGeometry(curbW - 0.02, 0.2, 0.24)
  for (let i = 0; i < curbCount; i++) {
    const cx = -spanW / 2 + curbW / 2 + i * curbW
    // Drop curb slightly at the main car gate & motorbike gate entrances!
    const isDrivewayDrop =
      (cx > -7.2 && cx < 1.3) || (cx > 2.9 && cx < 5.1)
    const curb = new THREE.Mesh(
      curbGeo,
      i % 2 === 0 ? mats.ceramicWhite : mats.base.darkSteel,
    )
    curb.position.set(cx, isDrivewayDrop ? 0.04 : 0.1, 21.18)
    curb.receiveShadow = true
    road.add(curb)
  }

  // Smooth wide concrete vehicle & motorbike entry ramps climbing cleanly from street (`y = 0.08`)
  // up to the +30 cm elevated compound apron (`y = 0.46`) at a gentle non-scraping gradient (~1:7)!
  const carRampShape = new THREE.Shape()
  carRampShape.moveTo(0, 0)
  carRampShape.lineTo(2.45, 0)
  carRampShape.lineTo(0, 0.38)
  carRampShape.closePath()
  const carRampGeo = new THREE.ExtrudeGeometry(carRampShape, {
    depth: 8.5,
    bevelEnabled: false,
  })
  carRampGeo.rotateY(-Math.PI / 2)
  const carRamp = new THREE.Mesh(carRampGeo, mats.base.concrete)
  carRamp.position.set(1.3, 0.08, 18.92)
  carRamp.receiveShadow = true
  road.add(carRamp)

  const bikeRampGeo = new THREE.ExtrudeGeometry(carRampShape, {
    depth: 2.2,
    bevelEnabled: false,
  })
  bikeRampGeo.rotateY(-Math.PI / 2)
  const bikeRamp = new THREE.Mesh(bikeRampGeo, mats.base.concrete)
  bikeRamp.position.set(4.85, 0.08, 18.92)
  bikeRamp.receiveShadow = true
  road.add(bikeRamp)

  // Raised concrete step curb beside Parcel Drop Box & Trash Bin so couriers stand dry above road
  const dropBoxStand = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.24, 0.85),
    mats.andesite,
  )
  dropBoxStand.position.set(5.55, 0.2, 19.35)
  dropBoxStand.receiveShadow = true
  road.add(dropBoxStand)

  // Stormwater drain grate along the front driveway apron
  const roadDrain = new THREE.Mesh(
    new THREE.BoxGeometry(12.8, 0.03, 0.34),
    mats.grateSteel,
  )
  roadDrain.position.set(-0.6, 0.44, 18.98)
  road.add(roadDrain)

  // 2. Two-Lane Indonesian Public Asphalt Street (`Z: 21.3..28.9`, 7.6m wide × 64m long)
  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(spanW, 0.08, 7.6),
    mats.asphaltRoadMat,
  )
  asphalt.position.set(0, 0.04, 25.1)
  asphalt.receiveShadow = true
  road.add(asphalt)

  // Opposite roadside curb + narrow green verge (`Z: 28.9..30.6`)
  const farCurb = new THREE.Mesh(
    new THREE.BoxGeometry(spanW, 0.18, 0.28),
    mats.base.concrete,
  )
  farCurb.position.set(0, 0.09, 29.02)
  road.add(farCurb)

  const farVerge = new THREE.Mesh(
    new THREE.BoxGeometry(spanW, 0.14, 1.8),
    mats.lawn,
  )
  farVerge.position.set(0, 0.07, 30.05)
  farVerge.receiveShadow = true
  road.add(farVerge)

  // 3. Tall Modern Indonesian Public Streetlights (`Tiang PJU LED`, height 6.2m)
  for (const lx of [-14.2, 14.2]) {
    const poleGroup = new THREE.Group()
    poleGroup.position.set(lx, 0.16, 20.65)

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.11, 6.2, 12),
      mats.base.darkSteel,
    )
    pole.position.y = 3.1
    pole.castShadow = true
    poleGroup.add(pole)

    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, 1.55),
      mats.base.darkSteel,
    )
    arm.position.set(0, 6.12, 0.72)
    poleGroup.add(arm)

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.1, 0.62),
      mats.base.darkSteel,
    )
    head.position.set(0, 6.1, 1.48)
    poleGroup.add(head)

    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.03, 0.52),
      mats.sconceGlow,
    )
    led.position.set(0, 6.04, 1.48)
    poleGroup.add(led)

    road.add(poleGroup)
  }

  return road
}

/**
 * Creates a neat modern Indonesian roadside dual trash bin enclosure
 * (`Kotak Sampah Minimalis Organik & Anorganik`) with Andesite base, dark-steel
 * vented surround, and color-coded green (Organik) & amber (Anorganik) hinged lids.
 */
export function createFrontTrashBinEnclosure(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const unit = new THREE.Group()
  unit.name = 'fence:trash-bin-enclosure'

  const organicMat = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.45,
  })
  const inorganicMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.45,
  })

  // Stone plinth & dark steel housing (`1.28m W × 0.84m H × 0.56m D`)
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.28, 0.82, 0.56),
    mats.andesite,
  )
  body.position.y = 0.41
  body.castShadow = true
  body.receiveShadow = true
  unit.add(body)

  // Front slatted dark steel ventilation doors
  for (const bx of [-0.31, 0.31]) {
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.66, 0.04),
      mats.base.darkSteel,
    )
    door.position.set(bx, 0.4, 0.28)
    unit.add(door)

    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.03, 0.03),
      mats.ceramicWhite,
    )
    handle.position.set(bx, 0.62, 0.31)
    unit.add(handle)
  }

  // Two distinct color-coded slanted top lids: Organic (Green) & Inorganic (Yellow)
  const lidLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.06, 0.54),
    organicMat,
  )
  lidLeft.position.set(-0.32, 0.85, 0)
  lidLeft.rotation.x = THREE.MathUtils.degToRad(5)
  lidLeft.castShadow = true
  unit.add(lidLeft)

  const lidRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.06, 0.54),
    inorganicMat,
  )
  lidRight.position.set(0.32, 0.85, 0)
  lidRight.rotation.x = THREE.MathUtils.degToRad(5)
  lidRight.castShadow = true
  unit.add(lidRight)

  return unit
}

/**
 * Creates cascading tropical Indonesian climbing vines (`Tanaman Rambat
 * Lee Kwan Yew / Sirih Gading`) draping organically over a front fence span,
 * paired with a low stone roadside planter bed at the base.
 */
export function createFenceClimbingVines(
  width: number,
  wallHeight: number,
  mats: TropicalHouseMaterials,
): THREE.Group {
  const vines = new THREE.Group()
  vines.name = 'landscape:fence-climbing-vines'

  // Top foliage crown resting cleanly along the fence coping
  const topCrown = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.22, 0.34),
    mats.foliage,
  )
  topCrown.position.set(0, wallHeight + 0.14, 0.06)
  topCrown.castShadow = true
  vines.add(topCrown)

  // Cascading curtain of organic green tendrils draping down the street face (`+Z`)
  const strandCount = Math.max(6, Math.floor(width / 0.28))
  for (let i = 0; i < strandCount; i++) {
    const t = strandCount === 1 ? 0.5 : i / (strandCount - 1)
    const sx = -width / 2 + 0.12 + t * (width - 0.24)
    // Deterministic organic wave lengths (0.55m .. 1.38m)
    const wave = Math.sin(i * 1.9 + 0.4) * 0.28 + Math.cos(i * 3.1) * 0.14
    const len = Math.max(0.5, 0.92 + wave)
    const strand = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, len, 0.09),
      i % 2 === 0 ? mats.foliageLight : mats.foliage,
    )
    strand.position.set(sx, wallHeight - len / 2 + 0.08, 0.22 + (i % 3) * 0.02)
    strand.castShadow = true
    vines.add(strand)
  }

  // Low stone sidewalk planter box + lush green border hedge at base of fence
  const planter = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.34, 0.44),
    mats.andesite,
  )
  planter.position.set(0, 0.17, 0.38)
  planter.receiveShadow = true
  vines.add(planter)

  const hedge = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.14, 0.36, 0.34),
    mats.foliageLight,
  )
  hedge.position.set(0, 0.46, 0.38)
  hedge.castShadow = true
  vines.add(hedge)

  return vines
}

/**
 * Creates a modern wall-mounted 7.4 kW AC Type-2 EV Home Wallbox Charger
 * (BYD Seal 82.56 kWh ready) with matte-black glass faceplate, glowing teal
 * charging status bar, Type-2 connector holster, and coiled cable loop.
 */
export function createEvWallboxCharger(
  mats: TropicalHouseMaterials,
): THREE.Group {
  const box = new THREE.Group()
  box.name = 'mep:ev-wallbox-charger'

  // Sleek matte-black wallbox chassis (`32 cm W × 46 cm H × 14 cm D`)
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.46, 0.14),
    mats.base.darkSteel,
  )
  chassis.castShadow = true
  box.add(chassis)

  // Glossy dark display bezel + bright emerald EV ready LED strip
  const face = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.34, 0.02),
    mats.grateSteel,
  )
  face.position.set(0, 0.02, 0.072)
  box.add(face)

  const statusBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.035, 0.025),
    mats.solarLed,
  )
  statusBar.position.set(0, 0.12, 0.08)
  box.add(statusBar)

  // Coiled Type-2 charging cable ring hanging neatly beneath the charger
  const cableCoil = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.018, 8, 18),
    mats.base.darkSteel,
  )
  cableCoil.position.set(0, -0.34, 0.04)
  box.add(cableCoil)

  // Type-2 charging plug holster on right side
  const plug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.038, 0.14, 10),
    mats.ceramicWhite,
  )
  plug.position.set(0.2, -0.02, 0.04)
  box.add(plug)

  return box
}

/**
 * Animated angled Indonesian monsoon rain particle field (`THREE.LineSegments`).
 */
export interface MonsoonRainSystem {
  lines: THREE.LineSegments
  update: (deltaSec: number) => void
  dispose: () => void
}

/**
 * Creates a slanted Indonesian monsoon rain particle field (`THREE.LineSegments`)
 * driven per frame via `update(deltaSec)`.
 */
export function createMonsoonRainSystem(dropCount = 1500): MonsoonRainSystem {
  const positions = new Float32Array(dropCount * 6)
  const speeds = new Float32Array(dropCount)

  const resetDrop = (i: number, randomY: boolean) => {
    const x = (Math.random() - 0.5) * 44
    const y = randomY ? Math.random() * 22 : 19 + Math.random() * 4
    const z = -26 + Math.random() * 58
    const base = i * 6
    positions[base] = x
    positions[base + 1] = y
    positions[base + 2] = z
    positions[base + 3] = x + 0.2
    positions[base + 4] = y - 0.78
    positions[base + 5] = z + 0.22
    speeds[i] = 18 + Math.random() * 9
  }

  for (let i = 0; i < dropCount; i++) {
    resetDrop(i, true)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const material = new THREE.LineBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0.48,
  })

  const lines = new THREE.LineSegments(geometry, material)
  lines.visible = false
  lines.name = 'weather:monsoon-rain'

  return {
    lines,
    update(deltaSec: number) {
      if (!lines.visible) return
      const attr = geometry.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < dropCount; i++) {
        const base = i * 6
        const dy = (speeds[i] ?? 20) * deltaSec
        const dx = dy * 0.22
        const dz = dy * 0.25

        positions[base]! += dx
        positions[base + 1]! -= dy
        positions[base + 2]! += dz
        positions[base + 3]! += dx
        positions[base + 4]! -= dy
        positions[base + 5]! += dz

        if ((positions[base + 1] ?? 0) < 0.1) {
          resetDrop(i, false)
        }
      }
      attr.needsUpdate = true
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
