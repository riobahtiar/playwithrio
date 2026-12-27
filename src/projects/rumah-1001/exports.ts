import * as THREE from 'three'

/**
 * Reusable Indonesian tropical-modern architectural primitives exported from
 * `rumah-1001`. Safe for other architecture or game projects to import from
 * `~/projects/rumah-1001/exports`.
 */

/**
 * Configuration options for {@link createRosterWall}.
 */
export interface RosterWallOptions {
  /** Number of horizontal breeze-block cells. */
  cols: number
  /** Number of vertical breeze-block rows. */
  rows: number
  /** Width/height of a single roster block in meters. Defaults to `0.28`. */
  cellSize?: number
  /** Wall depth in meters. Defaults to `0.14`. */
  depth?: number
  /** Material for the terracotta or concrete roster blocks. */
  material: THREE.Material
}

/**
 * Creates a perforated Indonesian ventilation breeze-block (`roster`) wall
 * centered along X with its base at `y = 0`.
 */
export function createRosterWall({
  cols,
  rows,
  cellSize = 0.28,
  depth = 0.14,
  material,
}: RosterWallOptions): THREE.Group {
  const group = new THREE.Group()
  group.name = 'export:roster-wall'

  const totalW = cols * cellSize
  const totalH = rows * cellSize
  const rib = cellSize * 0.22

  const hGeo = new THREE.BoxGeometry(totalW, rib, depth)
  for (let r = 0; r <= rows; r++) {
    const bar = new THREE.Mesh(hGeo, material)
    bar.position.set(0, r * cellSize, 0)
    bar.castShadow = true
    bar.receiveShadow = true
    group.add(bar)
  }

  const vGeo = new THREE.BoxGeometry(rib, totalH, depth)
  for (let c = 0; c <= cols; c++) {
    const post = new THREE.Mesh(vGeo, material)
    post.position.set(-totalW / 2 + c * cellSize, totalH / 2, 0)
    post.castShadow = true
    post.receiveShadow = true
    group.add(post)
  }

  const finGeo = new THREE.BoxGeometry(cellSize * 0.72, rib * 0.6, depth * 0.75)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 2 === 0) {
        const fin = new THREE.Mesh(finGeo, material)
        fin.position.set(
          -totalW / 2 + (c + 0.5) * cellSize,
          (r + 0.5) * cellSize,
          0,
        )
        fin.rotation.x = Math.PI / 6
        group.add(fin)
      }
    }
  }

  return group
}

/**
 * Configuration options for {@link createSolarPanelArray}.
 */
export interface SolarPanelArrayOptions {
  /** Number of panels side by side. Defaults to `6`. */
  cols?: number
  /** Number of rows. Defaults to `2`. */
  rows?: number
  /** Tilt angle in degrees toward the sun. Defaults to `14`. */
  tiltDeg?: number
}

/**
 * Creates a rooftop photovoltaic solar panel array with aluminum mounting
 * rails and dark-blue silicon cell modules.
 */
export function createSolarPanelArray({
  cols = 6,
  rows = 2,
  tiltDeg = 14,
}: SolarPanelArrayOptions = {}): THREE.Group {
  const group = new THREE.Group()
  group.name = 'export:solar-panel-array'

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.35,
    metalness: 0.78,
  })
  const cellMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f2557,
    roughness: 0.16,
    metalness: 0.45,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  })
  const gridMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.4,
    metalness: 0.6,
  })

  const panelW = 1.05
  const panelD = 1.65
  const gap = 0.08
  const totalW = cols * panelW + (cols - 1) * gap
  const totalD = rows * panelD + (rows - 1) * gap

  const tiltGroup = new THREE.Group()
  tiltGroup.rotation.x = THREE.MathUtils.degToRad(tiltDeg)
  tiltGroup.position.y = 0.35

  const panelGeo = new THREE.BoxGeometry(panelW, 0.05, panelD)
  const cellGeo = new THREE.BoxGeometry(panelW - 0.06, 0.02, panelD - 0.06)
  const stripGeo = new THREE.BoxGeometry(panelW - 0.08, 0.025, 0.015)

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = -totalW / 2 + panelW / 2 + c * (panelW + gap)
      const z = -totalD / 2 + panelD / 2 + r * (panelD + gap)

      const frame = new THREE.Mesh(panelGeo, frameMat)
      frame.position.set(x, 0, z)
      frame.castShadow = true
      tiltGroup.add(frame)

      const cell = new THREE.Mesh(cellGeo, cellMat)
      cell.position.set(x, 0.025, z)
      tiltGroup.add(cell)

      for (const offsetZ of [-0.45, 0, 0.45]) {
        const strip = new THREE.Mesh(stripGeo, gridMat)
        strip.position.set(x, 0.03, z + offsetZ)
        tiltGroup.add(strip)
      }
    }
  }

  // Flush aluminum mounting rails sitting cleanly UNDERNEATH the panels inside tiltGroup (zero piercing!)
  const railGeo = new THREE.BoxGeometry(totalW - 0.12, 0.05, 0.065)
  for (const rz of [-totalD * 0.34, 0, totalD * 0.34]) {
    const rail = new THREE.Mesh(railGeo, frameMat)
    rail.position.set(0, -0.055, rz)
    tiltGroup.add(rail)
  }

  // Short flush roof-clamp brackets directly beneath the rails
  const clampGeo = new THREE.BoxGeometry(0.06, 0.08, 0.08)
  for (const lx of [-totalW / 2 + 0.55, 0, totalW / 2 - 0.55]) {
    for (const rz of [-totalD * 0.34, totalD * 0.34]) {
      const clamp = new THREE.Mesh(clampGeo, frameMat)
      clamp.position.set(lx, -0.11, rz)
      tiltGroup.add(clamp)
    }
  }

  group.add(tiltGroup)
  return group
}

/**
 * Handle returned by {@link createCeilingFan} so the animation loop can spin
 * the blades smoothly.
 */
export interface CeilingFanAssembly {
  group: THREE.Group
  blades: THREE.Group
}

/**
 * Creates a tropical overhead ceiling fan assembly hanging downwards from `y = 0`.
 */
export function createCeilingFan(): CeilingFanAssembly {
  const group = new THREE.Group()
  group.name = 'export:ceiling-fan'

  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.75,
  })
  const timberBlade = new THREE.MeshStandardMaterial({
    color: 0x9a6539,
    roughness: 0.55,
    metalness: 0.05,
  })
  const lampGlow = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.6,
  })

  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.38, 10),
    darkMetal,
  )
  rod.position.y = -0.19
  group.add(rod)

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.1, 16),
    darkMetal,
  )
  hub.position.y = -0.39
  group.add(hub)

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), lampGlow)
  bulb.position.y = -0.46
  group.add(bulb)

  const blades = new THREE.Group()
  blades.position.y = -0.39
  const bladeGeo = new THREE.BoxGeometry(0.68, 0.02, 0.15)

  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group()
    arm.rotation.y = (Math.PI / 2) * i
    const blade = new THREE.Mesh(bladeGeo, timberBlade)
    blade.position.x = 0.42
    blade.rotation.x = 0.14
    blade.castShadow = true
    arm.add(blade)
    blades.add(arm)
  }

  group.add(blades)
  return { group, blades }
}

/**
 * Creates a stylized architectural-scale car for residential carport layouts.
 * Dimensions roughly `1.8m W × 1.45m H × 4.2m L`, resting on `y = 0`.
 */
export function createStylizedCar(bodyColor: number): THREE.Group {
  const car = new THREE.Group()
  car.name = 'export:stylized-car'

  const paintMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.3,
    metalness: 0.45,
  })
  const cabinGlass = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.15,
    metalness: 0.6,
  })
  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.85,
  })
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.5,
  })

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.58, 4.15), paintMat)
  chassis.position.y = 0.56
  chassis.castShadow = true
  chassis.receiveShadow = true
  car.add(chassis)

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.52, 2.05), cabinGlass)
  cabin.position.set(0, 1.08, -0.18)
  cabin.castShadow = true
  car.add(cabin)

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 1.9), paintMat)
  roof.position.set(0, 1.36, -0.18)
  car.add(roof)

  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16)
  for (const wx of [-0.84, 0.84]) {
    for (const wz of [-1.28, 1.28]) {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat)
      wheel.rotation.z = Math.PI / 2
      wheel.position.set(wx, 0.32, wz)
      wheel.castShadow = true
      car.add(wheel)
    }
  }

  for (const lx of [-0.58, 0.58]) {
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.06), lightMat)
    headlight.position.set(lx, 0.62, 2.08)
    car.add(headlight)
  }

  return car
}

/**
 * Creates a sculpted architectural-scale fastback electric SUV inspired by the
 * **BYD Sealion 7** (`4.83 m L × 1.92 m W × 1.62 m H`, Atlantis Grey Metallic):
 * extruded fastback coupe-SUV silhouette, panoramic glass roof, closed Ocean-X
 * front fascia with glowing double-U LED DRLs, full-width crimson rear LED
 * lightbar, roof spoiler, gloss-black wheel arches, and 20" two-tone alloy wheels.
 * Rests cleanly on `y = 0`, facing `+Z`.
 */
export function createBydSealion7(bodyColor = 0x526575): THREE.Group {
  const suv = new THREE.Group()
  suv.name = 'export:byd-sealion-7'

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: bodyColor,
    roughness: 0.2,
    metalness: 0.55,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  })
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.35,
    clearcoat: 1.0,
  })
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.65,
    metalness: 0.25,
  })
  const alloyMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.85,
  })
  const caliperMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.35,
  })
  const drlMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 1.35,
  })
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.4,
  })

  // 1. Sculpted fastback coupe-SUV lower & upper body extruded along X (length 4.78m along Z, height 1.60m)
  const profile = new THREE.Shape()
  // Shape X maps to local +Z (front = +2.38, rear = -2.38); Shape Y maps to world Y
  profile.moveTo(-2.36, 0.32)  // Rear diffuser bottom
  profile.lineTo(2.34, 0.28)   // Front splitter bottom
  profile.lineTo(2.42, 0.48)   // Low Ocean-X nose tip
  profile.lineTo(2.3, 0.78)    // Sculpted hood front edge
  profile.lineTo(1.15, 0.96)   // Hood base of windshield
  profile.lineTo(0.28, 1.58)   // Sleek raked A-pillar / windshield top
  profile.lineTo(-0.85, 1.56)  // Sweeping coupe-SUV roofline
  profile.lineTo(-2.05, 1.12)  // Fastback sloping rear glass
  profile.lineTo(-2.34, 1.04)  // Ducktail lip spoiler
  profile.lineTo(-2.4, 0.62)   // Sculpted tailgate
  profile.closePath()

  const bodyW = 1.88
  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: bodyW,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.05,
    bevelSegments: 2,
  })
  // Rotate so shape X -> +Z, shape Y -> +Y, extrusion centered on X
  bodyGeo.translate(0, 0, -bodyW / 2)
  bodyGeo.rotateY(-Math.PI / 2)

  const mainBody = new THREE.Mesh(bodyGeo, paintMat)
  mainBody.castShadow = true
  mainBody.receiveShadow = true
  suv.add(mainBody)

  // 2. Tinted Panoramic Glass Greenhouse & Side Window Belt
  const cabinProfile = new THREE.Shape()
  cabinProfile.moveTo(-1.92, 1.05)
  cabinProfile.lineTo(1.08, 0.98)
  cabinProfile.lineTo(0.26, 1.55)
  cabinProfile.lineTo(-0.82, 1.53)
  cabinProfile.closePath()

  const cabinGeo = new THREE.ExtrudeGeometry(cabinProfile, {
    depth: 1.62,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 1,
  })
  cabinGeo.translate(0, 0, -1.62 / 2)
  cabinGeo.rotateY(-Math.PI / 2)

  const greenhouse = new THREE.Mesh(cabinGeo, glassMat)
  suv.add(greenhouse)

  // Gloss-black panoramic roof glass insert & sporty upper roof lip spoiler
  const roofGlass = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 1.55), glassMat)
  roofGlass.position.set(0, 1.59, -0.35)
  suv.add(roofGlass)

  const roofSpoiler = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.05, 0.24), trimMat)
  roofSpoiler.position.set(0, 1.54, -1.25)
  roofSpoiler.rotation.x = 0.22
  suv.add(roofSpoiler)

  // 3. Gloss-black lower rocker skirts, Ocean-X front aero intake & rear diffuser
  const frontIntake = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.22, 0.14), trimMat)
  frontIntake.position.set(0, 0.4, 2.38)
  suv.add(frontIntake)

  const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.24, 0.16), trimMat)
  rearDiffuser.position.set(0, 0.42, -2.38)
  suv.add(rearDiffuser)

  for (const sx of [-0.94, 0.94]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 2.55), trimMat)
    skirt.position.set(sx, 0.34, 0)
    suv.add(skirt)

    // Sleek wing side mirrors
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.16), trimMat)
    mirror.position.set(sx > 0 ? 1.04 : -1.04, 1.06, 0.68)
    suv.add(mirror)
  }

  // 4. Signature BYD Ocean-X Double-U Floating LED Headlights (`+Z`) & Full-Width Crimson Rear Lightbar (`-Z`)
  for (const hx of [-0.66, 0.66]) {
    const headlamp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.075, 0.12), drlMat)
    headlamp.position.set(hx, 0.78, 2.34)
    headlamp.rotation.y = hx > 0 ? 0.2 : -0.2
    suv.add(headlamp)

    const drlDrop = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.18, 0.08), drlMat)
    drlDrop.position.set(hx > 0 ? 0.85 : -0.85, 0.68, 2.32)
    suv.add(drlDrop)
  }

  // Full-width glowing red LED rear tail-light bar
  const rearLightBar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.07, 0.08), tailMat)
  rearLightBar.position.set(0, 0.98, -2.4)
  suv.add(rearLightBar)

  // 5. Four 20-Inch Two-Tone Machined Alloy Wheels + Red Performance Brake Calipers
  const tireGeo = new THREE.CylinderGeometry(0.37, 0.37, 0.26, 20)
  const rimGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.275, 16)
  const hubGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.29, 10)
  for (const wx of [-0.9, 0.9]) {
    for (const wz of [-1.42, 1.42]) {
      const wheelGroup = new THREE.Group()
      wheelGroup.position.set(wx, 0.37, wz)

      const tire = new THREE.Mesh(tireGeo, trimMat)
      tire.rotation.z = Math.PI / 2
      tire.castShadow = true
      wheelGroup.add(tire)

      const rim = new THREE.Mesh(rimGeo, alloyMat)
      rim.rotation.z = Math.PI / 2
      wheelGroup.add(rim)

      const hub = new THREE.Mesh(hubGeo, trimMat)
      hub.rotation.z = Math.PI / 2
      wheelGroup.add(hub)

      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.09), caliperMat)
      caliper.position.set(wx > 0 ? 0.11 : -0.11, 0.05, -0.1)
      wheelGroup.add(caliper)

      suv.add(wheelGroup)
    }
  }

  return suv
}

/**
 * Creates a stylized architectural-scale scooter/motorbike for residential parking.
 * Dimensions roughly `0.68m W × 1.05m H × 1.85m L`, resting on `y = 0`.
 */
export function createStylizedMotorbike(bodyColor: number): THREE.Group {
  const bike = new THREE.Group()
  bike.name = 'export:stylized-motorbike'

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.35,
    metalness: 0.4,
  })
  const seatMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    roughness: 0.8,
  })
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.9,
  })

  const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.12, 14)
  for (const wz of [-0.62, 0.62]) {
    const wheel = new THREE.Mesh(wheelGeo, tireMat)
    wheel.rotation.z = Math.PI / 2
    wheel.position.set(0, 0.24, wz)
    wheel.castShadow = true
    bike.add(wheel)
  }

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 1.32), bodyMat)
  body.position.set(0, 0.56, -0.05)
  body.castShadow = true
  bike.add(body)

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.72), seatMat)
  seat.position.set(0, 0.78, -0.22)
  bike.add(seat)

  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.62, 0.18), bodyMat)
  shield.position.set(0, 0.72, 0.52)
  shield.rotation.x = -0.18
  bike.add(shield)

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.05), seatMat)
  handle.position.set(0, 1.02, 0.46)
  bike.add(handle)

  return bike
}
