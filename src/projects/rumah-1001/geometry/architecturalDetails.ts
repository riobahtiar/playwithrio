import * as THREE from 'three'
import type { ArchitecturalMaterialPalette } from '~/kits/three'

/**
 * Handle collected for every modern window so the scene animation loop can
 * smoothly tilt open awning sashes (`jendela jungkit`) and draw/open interior
 * modern linen curtains (`tirai`) in unison.
 */
export interface AnimatedWindowHandle {
  /** Top-hinged awning glass sash pivot (tilts outward around X). */
  sashPivot?: THREE.Group
  /** Interior left curtain drape (scales along X around left edge). */
  curtainLeft: THREE.Group
  /** Interior right curtain drape (scales along X around right edge). */
  curtainRight: THREE.Group
}

/**
 * Handle collected for operable architectural doors (hinged entry/room doors
 * and horizontal sliding glass patio/balcony doors).
 */
export interface AnimatedDoorHandle {
  kind: 'swing' | 'slide'
  /** Movable pivot (for `'swing'`) or leaf group (for `'slide'`). */
  target: THREE.Group
  /** Resting closed value (angle in rad or local X position in meters). */
  closedValue: number
  /** Open value (angle in rad or local X position in meters). */
  openValue: number
}

/**
 * Configuration options for {@link createModernWindow}.
 */
export interface ModernWindowOptions {
  /** Outer opening width in meters. */
  width: number
  /** Outer opening height in meters. */
  height: number
  /** Wall thickness in meters so frame & interior curtains sit flush. Defaults to `0.24`. */
  wallThickness?: number
  /** Number of vertical mullion panels. Defaults to `2`. */
  panes?: number
  /** Whether to include a projecting concrete rain hood (`topi-topi`). Defaults to `true`. */
  rainHood?: boolean
  /** Depth of the rain hood overhang in meters. Defaults to `0.55`. */
  hoodDepth?: number
  /** Optional shared registry receiving the animation handle. */
  registry?: AnimatedWindowHandle[]
  /** Optional interior linen curtain material. */
  curtainMaterial?: THREE.Material
  /** Optional dedicated clear architectural window glass material. */
  glassMaterial?: THREE.Material
  /** Shared material palette. */
  materials: Pick<ArchitecturalMaterialPalette, 'darkSteel' | 'glass' | 'concrete'>
}

/**
 * Creates a modern recessed Indonesian architectural window fitted cleanly
 * inside a true punched wall opening: slim charcoal aluminum perimeter frame,
 * crystal-clear operable top-hung awning glass sash (`jendela jungkit`),
 * projecting concrete rain hood (`topi-topi beton`), sloped exterior sill,
 * and interior pleated linen curtains (`tirai`) on a ceiling track.
 */
export function createModernWindow({
  width,
  height,
  wallThickness = 0.24,
  panes = 2,
  rainHood = true,
  hoodDepth = 0.56,
  registry,
  curtainMaterial,
  glassMaterial,
  materials,
}: ModernWindowOptions): THREE.Group {
  const group = new THREE.Group()
  group.name = 'detail:modern-window'

  const frameT = 0.06
  const frameD = wallThickness + 0.03
  const paneMat = glassMaterial ?? materials.glass

  // Slim modern aluminum perimeter jambs, head, and sloped exterior sill
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(width, frameT, frameD),
    materials.darkSteel,
  )
  top.position.y = height / 2 - frameT / 2
  group.add(top)

  const bottom = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, frameT, frameD + 0.08),
    materials.darkSteel,
  )
  bottom.position.set(0, -height / 2 + frameT / 2, 0.04)
  group.add(bottom)

  for (const sx of [-width / 2 + frameT / 2, width / 2 - frameT / 2]) {
    const jamb = new THREE.Mesh(
      new THREE.BoxGeometry(frameT, height, frameD),
      materials.darkSteel,
    )
    jamb.position.x = sx
    group.add(jamb)
  }

  // Operable top-hung awning sash (pivots cleanly outward toward +Z around top rail)
  const innerW = width - frameT * 2
  const innerH = height - frameT * 2
  const sashPivot = new THREE.Group()
  sashPivot.position.set(0, height / 2 - frameT, wallThickness * 0.2)

  // Slim 4-sided sash frame around clear glazing
  const sashTop = new THREE.Mesh(
    new THREE.BoxGeometry(innerW, 0.035, 0.05),
    materials.darkSteel,
  )
  sashTop.position.y = -0.0175
  sashPivot.add(sashTop)

  const sashBottom = new THREE.Mesh(
    new THREE.BoxGeometry(innerW, 0.04, 0.055),
    materials.darkSteel,
  )
  sashBottom.position.y = -innerH + 0.02
  sashPivot.add(sashBottom)

  for (const sx of [-innerW / 2 + 0.02, innerW / 2 - 0.02]) {
    const sashSide = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, innerH, 0.05),
      materials.darkSteel,
    )
    sashSide.position.set(sx, -innerH / 2, 0)
    sashPivot.add(sashSide)
  }

  for (let i = 1; i < panes; i++) {
    const mx = -innerW / 2 + (innerW / panes) * i
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, innerH, 0.05),
      materials.darkSteel,
    )
    mullion.position.set(mx, -innerH / 2, 0)
    sashPivot.add(mullion)
  }

  const sashGlass = new THREE.Mesh(
    new THREE.BoxGeometry(innerW - 0.06, innerH - 0.06, 0.018),
    paneMat,
  )
  sashGlass.position.y = -innerH / 2
  sashPivot.add(sashGlass)
  group.add(sashPivot)

  // Interior modern pleated linen curtains hanging cleanly behind the opening (`-Z`)
  const drapeMat =
    curtainMaterial ??
    new THREE.MeshStandardMaterial({
      color: 0xefe9de,
      roughness: 0.92,
      side: THREE.DoubleSide,
    })

  const interiorZ = -wallThickness / 2 - 0.06
  const curtainTrack = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.28, 0.032, 0.035),
    materials.darkSteel,
  )
  curtainTrack.position.set(0, height / 2 + 0.06, interiorZ)
  group.add(curtainTrack)

  const halfCurtainW = (width + 0.2) / 2
  const curtainH = height + 0.2

  const curtainLeft = new THREE.Group()
  curtainLeft.position.set(-halfCurtainW, 0, interiorZ)
  const leftPanel = new THREE.Mesh(
    new THREE.BoxGeometry(halfCurtainW, curtainH, 0.035),
    drapeMat,
  )
  leftPanel.position.set(halfCurtainW / 2, -0.02, 0)
  curtainLeft.add(leftPanel)
  group.add(curtainLeft)

  const curtainRight = new THREE.Group()
  curtainRight.position.set(halfCurtainW, 0, interiorZ)
  const rightPanel = new THREE.Mesh(
    new THREE.BoxGeometry(halfCurtainW, curtainH, 0.035),
    drapeMat,
  )
  rightPanel.position.set(-halfCurtainW / 2, -0.02, 0)
  curtainRight.add(rightPanel)
  group.add(curtainRight)

  registry?.push({ sashPivot, curtainLeft, curtainRight })

  // Projecting concrete rain hood (`topi-topi`) blocking monsoon wind-driven rain
  if (rainHood) {
    const hood = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.34, 0.1, hoodDepth),
      materials.concrete,
    )
    hood.position.set(0, height / 2 + 0.06, wallThickness / 2 + hoodDepth / 2 - 0.04)
    hood.castShadow = true
    hood.receiveShadow = true
    group.add(hood)
  }

  return group
}

/**
 * Specification for a single real cutout opening (window or door) inside
 * {@link createWallWithOpenings}. Coordinates are in the wall's local space:
 * `x` centered in `[-length/2, +length/2]`, `bottomY` above floor `0`.
 */
export interface WallOpeningSpec {
  /** Center position along the wall's local X axis. */
  x: number
  /** Bottom edge height above floor (`y = 0`). */
  bottomY: number
  /** Cutout width in meters. */
  width: number
  /** Cutout height in meters. */
  height: number
  /** `'window'` installs a modern operable window + curtains; `'door'` leaves a clean hollow doorway cutout. */
  kind?: 'window' | 'door'
  /** Mullion panes for windows. Defaults to `2`. */
  panes?: number
  /** Include exterior concrete rain hood (`topi-topi`). Defaults to `true`. */
  rainHood?: boolean
  /** Rain hood overhang depth in meters. */
  hoodDepth?: number
}

/**
 * Configuration options for {@link createWallWithOpenings}.
 */
export interface WallWithOpeningsOptions {
  /** Wall span length along local X in meters. */
  length: number
  /** Wall height along Y in meters. */
  height: number
  /** Wall thickness along Z in meters. Defaults to `0.24`. */
  thickness?: number
  /** Wall surface material (plaster / stone). */
  wallMaterial: THREE.Material
  /** Real punched window and/or door openings. */
  openings: WallOpeningSpec[]
  /** Shared animation registry for operable sashes & curtains. */
  registry?: AnimatedWindowHandle[]
  /** Interior curtain material. */
  curtainMaterial?: THREE.Material
  /** Clear modern window glass material. */
  glassMaterial?: THREE.Material
  /** Shared base architectural palette. */
  materials: Pick<ArchitecturalMaterialPalette, 'darkSteel' | 'glass' | 'concrete'>
}

/**
 * Creates a true architectural wall with real geometric `THREE.Path` holes
 * punched cleanly through the extruded mesh for every window and doorway —
 * completely eliminating Z-fighting and letting light, clear glass, operable
 * sashes, and interior curtains read cleanly from both outside and inside.
 *
 * Exterior face points toward `+Z`; interior face points toward `-Z`.
 */
export function createWallWithOpenings({
  length,
  height,
  thickness = 0.24,
  wallMaterial,
  openings,
  registry,
  curtainMaterial,
  glassMaterial,
  materials,
}: WallWithOpeningsOptions): THREE.Group {
  const group = new THREE.Group()
  group.name = 'detail:wall-with-openings'

  const halfL = length / 2
  const shape = new THREE.Shape()
  shape.moveTo(-halfL, 0)
  shape.lineTo(halfL, 0)
  shape.lineTo(halfL, height)
  shape.lineTo(-halfL, height)
  shape.closePath()

  for (const op of openings) {
    const x0 = Math.max(-halfL + 0.08, op.x - op.width / 2)
    const x1 = Math.min(halfL - 0.08, op.x + op.width / 2)
    const y0 = Math.max(0.02, op.bottomY)
    const y1 = Math.min(height - 0.06, op.bottomY + op.height)
    if (x1 <= x0 || y1 <= y0) continue

    const hole = new THREE.Path()
    hole.moveTo(x0, y0)
    hole.lineTo(x1, y0)
    hole.lineTo(x1, y1)
    hole.lineTo(x0, y1)
    hole.closePath()
    shape.holes.push(hole)
  }

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
  })
  // Center wall thickness symmetrically around z = 0 (`[-thickness/2, +thickness/2]`)
  extrudeGeo.translate(0, 0, -thickness / 2)

  // Normalize planar UVs so procedural plaster/stone textures tile at consistent world scale
  const uv = extrudeGeo.getAttribute('uv')
  if (uv) {
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * 0.28, uv.getY(i) * 0.28)
    }
    uv.needsUpdate = true
  }

  const wallMesh = new THREE.Mesh(extrudeGeo, wallMaterial)
  wallMesh.castShadow = true
  wallMesh.receiveShadow = true
  group.add(wallMesh)

  for (const op of openings) {
    if (op.kind === 'door') continue
    const win = createModernWindow({
      width: op.width,
      height: op.height,
      wallThickness: thickness,
      panes: op.panes ?? 2,
      rainHood: op.rainHood ?? true,
      hoodDepth: op.hoodDepth ?? 0.56,
      registry,
      curtainMaterial,
      glassMaterial,
      materials,
    })
    win.position.set(op.x, op.bottomY + op.height / 2, 0)
    group.add(win)
  }

  return group
}

/**
 * Configuration options for {@link createRainBaffleLouvers}.
 */
export interface RainBaffleLouverOptions {
  /** Total span width in meters. */
  width: number
  /** Total screen height in meters. */
  height: number
  /** Vertical spacing between downward-angled blades. Defaults to `0.16`. */
  bladeSpacing?: number
  bladeMaterial: THREE.Material
  frameMaterial: THREE.Material
}

/**
 * Creates a monsoon-proof downward-angled louver screen (`kisi-kisi anti-tampias`)
 * allowing cross-breeze while deflecting heavy driving rain outward.
 */
export function createRainBaffleLouvers({
  width,
  height,
  bladeSpacing = 0.16,
  bladeMaterial,
  frameMaterial,
}: RainBaffleLouverOptions): THREE.Group {
  const group = new THREE.Group()
  group.name = 'detail:rain-baffle-louvers'

  const postGeo = new THREE.BoxGeometry(0.08, height, 0.18)
  const postPositions = [-width / 2 + 0.04, width / 2 - 0.04]
  if (width > 2.6) postPositions.push(0)
  for (const px of postPositions) {
    const post = new THREE.Mesh(postGeo, frameMaterial)
    post.position.set(px, height / 2, 0)
    post.castShadow = true
    group.add(post)
  }

  const bladeCount = Math.max(2, Math.floor((height - 0.1) / bladeSpacing))
  const bladeGeo = new THREE.BoxGeometry(width - 0.12, 0.028, 0.17)
  for (let i = 0; i < bladeCount; i++) {
    const blade = new THREE.Mesh(bladeGeo, bladeMaterial)
    blade.position.set(0, 0.1 + i * bladeSpacing, 0)
    blade.rotation.x = THREE.MathUtils.degToRad(38)
    blade.castShadow = true
    blade.receiveShadow = true
    group.add(blade)
  }

  return group
}

/**
 * Configuration options for {@link createSlopedTropicalRoof}.
 */
export interface SlopedTropicalRoofOptions {
  width: number
  depth: number
  peakHeight?: number
  /** High-SRI Cool-Roof light-colored twinwall uPVC material. */
  roofMaterial: THREE.Material
  /** Fascia / gutter trim material. */
  trimMaterial: THREE.Material
  /** Warm wood underside soffit material. */
  soffitMaterial: THREE.Material
  /** Optional light plaster material for triangular gable infill walls. Defaults to `soffitMaterial`. */
  gableMaterial?: THREE.Material
}

/**
 * Creates a Cool-Roof pitched Indonesian tropical-modern gable roof (`atap miring
 * uPVC Twinwall terang anti-panas`) with wide overhangs (`tritisan`), ventilated
 * ridge vent (`nok ventilasi`), warm wood soffit, and concealed gutters.
 */
export function createSlopedTropicalRoof({
  width,
  depth,
  peakHeight = 2.0,
  roofMaterial,
  trimMaterial,
  soffitMaterial,
  gableMaterial,
}: SlopedTropicalRoofOptions): THREE.Group {
  const group = new THREE.Group()
  group.name = 'detail:cool-sloped-roof'

  const halfDepth = depth / 2
  const slopeLen = Math.hypot(halfDepth, peakHeight)
  const slopeAngle = Math.atan2(peakHeight, halfDepth)

  const soffit = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.16, 0.08, depth - 0.16),
    soffitMaterial,
  )
  soffit.position.y = 0.04
  soffit.receiveShadow = true
  group.add(soffit)

  const triShape = new THREE.Shape()
  triShape.moveTo(-halfDepth, 0)
  triShape.lineTo(halfDepth, 0)
  triShape.lineTo(0, peakHeight)
  triShape.closePath()
  const triGeo = new THREE.ExtrudeGeometry(triShape, {
    depth: 0.18,
    bevelEnabled: false,
  })

  const gableMat = gableMaterial ?? soffitMaterial
  for (const gx of [-width / 2 + 0.65, width / 2 - 0.83]) {
    const gable = new THREE.Mesh(triGeo, gableMat)
    gable.rotation.y = Math.PI / 2
    gable.position.set(gx, 0.08, 0)
    gable.castShadow = true
    group.add(gable)
  }

  const planeGeo = new THREE.BoxGeometry(width, 0.14, slopeLen + 0.25)

  const frontSlope = new THREE.Mesh(planeGeo, roofMaterial)
  frontSlope.position.set(0, peakHeight / 2 + 0.08, halfDepth / 2)
  frontSlope.rotation.x = slopeAngle
  frontSlope.castShadow = true
  frontSlope.receiveShadow = true
  group.add(frontSlope)

  const rearSlope = new THREE.Mesh(planeGeo, roofMaterial)
  rearSlope.position.set(0, peakHeight / 2 + 0.08, -halfDepth / 2)
  rearSlope.rotation.x = -slopeAngle
  rearSlope.castShadow = true
  rearSlope.receiveShadow = true
  group.add(rearSlope)

  // Raised ventilated ridge vent (`nok ventilasi`) letting hot attic air escape!
  const ridgeVentBase = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.4, 0.16, 0.22),
    trimMaterial,
  )
  ridgeVentBase.position.set(0, peakHeight + 0.16, 0)
  group.add(ridgeVentBase)

  const ridgeCap = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.14, 0.1, 0.46),
    roofMaterial,
  )
  ridgeCap.position.set(0, peakHeight + 0.27, 0)
  ridgeCap.castShadow = true
  group.add(ridgeCap)

  // Perimeter fascia & gutters (`lisplang + talang air`)
  const gutterGeo = new THREE.BoxGeometry(width + 0.08, 0.18, 0.16)
  for (const gz of [-halfDepth - 0.04, halfDepth + 0.04]) {
    const gutter = new THREE.Mesh(gutterGeo, trimMaterial)
    gutter.position.set(0, 0.06, gz)
    gutter.castShadow = true
    group.add(gutter)
  }

  return group
}

/**
 * Configuration options for {@link createModernDoor}.
 */
export interface ModernDoorOptions {
  /** Door opening width in meters. Defaults to `0.92` (`1.6` for double entry). */
  width?: number
  /** Door height in meters. Defaults to `2.2`. */
  height?: number
  /** Host wall thickness so the door jamb wraps cleanly on both sides. Defaults to `0.24`. */
  wallThickness?: number
  /** Whether to render a grand double-leaf door with dual tall pull handles. */
  doubleLeaf?: boolean
  /** Swing direction (`1` opens toward +Z, `-1` opens toward -Z). Defaults to `-1`. */
  swingSign?: 1 | -1
  /** Optional shared door animation registry for smooth open/close previews. */
  doorRegistry?: AnimatedDoorHandle[]
  /** Door leaf wood/steel material. */
  leafMaterial: THREE.Material
  /** Frame (`kusen`) material. */
  frameMaterial: THREE.Material
  /** Brushed steel/chrome handle material. */
  handleMaterial: THREE.Material
  /** Optional subtle clear glass vertical inset strip on modern doors. */
  glassMaterial?: THREE.Material
}

/**
 * Creates a crisp modern Indonesian architectural door (`pintu modern`) with a
 * full wrap-around dark frame (`kusen`), metallic floor threshold strip, recessed
 * panel grooves, optional glass inset, and brushed metallic handles on both faces.
 * Supports smooth hinged opening via `doorRegistry`. Base rests at `y = 0`.
 */
export function createModernDoor({
  width = 0.92,
  height = 2.2,
  wallThickness = 0.24,
  doubleLeaf = false,
  swingSign = -1,
  doorRegistry,
  leafMaterial,
  frameMaterial,
  handleMaterial,
  glassMaterial,
}: ModernDoorOptions): THREE.Group {
  const door = new THREE.Group()
  door.name = 'detail:modern-door'

  const jambT = 0.07
  const jambD = wallThickness + 0.08

  // Wrap-around dark architectural door frame (`kusen`) + floor threshold plate
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(width + jambT * 2, jambT, jambD),
    frameMaterial,
  )
  head.position.set(0, height + jambT / 2, 0)
  head.castShadow = true
  door.add(head)

  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(width + jambT * 2, 0.028, jambD + 0.04),
    frameMaterial,
  )
  threshold.position.set(0, 0.014, 0)
  door.add(threshold)

  for (const sx of [-width / 2 - jambT / 2, width / 2 + jambT / 2]) {
    const jamb = new THREE.Mesh(
      new THREE.BoxGeometry(jambT, height + jambT, jambD),
      frameMaterial,
    )
    jamb.position.set(sx, (height + jambT) / 2, 0)
    jamb.castShadow = true
    door.add(jamb)
  }

  const leafD = 0.065

  const buildSingleLeaf = (leafW: number, hingeSide: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group()
    pivot.position.set(hingeSide * (leafW / 2), 0, 0)
    // Shift pivot to outer jamb edge
    const leafOffsetX = -hingeSide * (leafW / 2)

    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(leafW - 0.02, height - 0.03, leafD),
      leafMaterial,
    )
    panel.position.set(leafOffsetX, height / 2 + 0.01, 0)
    panel.castShadow = true
    panel.receiveShadow = true
    pivot.add(panel)

    // Modern horizontal accent grooves on both faces
    for (const gy of [height * 0.28, height * 0.68]) {
      const groove = new THREE.Mesh(
        new THREE.BoxGeometry(leafW - 0.12, 0.026, leafD + 0.014),
        frameMaterial,
      )
      groove.position.set(leafOffsetX, gy, 0)
      pivot.add(groove)
    }

    if (glassMaterial) {
      const inset = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(0.18, leafW * 0.24), height * 0.66, leafD + 0.016),
        glassMaterial,
      )
      inset.position.set(leafOffsetX, height * 0.52, 0)
      pivot.add(inset)
    }

    // Handle positioned near the free (latch) edge on both faces
    const latchX = leafOffsetX - hingeSide * (leafW / 2 - 0.12)
    for (const hz of [-(leafD / 2 + 0.045), leafD / 2 + 0.045]) {
      if (doubleLeaf) {
        const pull = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.018, 0.88, 8),
          handleMaterial,
        )
        pull.position.set(latchX, 1.16, hz)
        pivot.add(pull)
      } else {
        const lever = new THREE.Mesh(
          new THREE.BoxGeometry(0.15, 0.03, 0.03),
          handleMaterial,
        )
        lever.position.set(latchX + hingeSide * 0.04, 1.02, hz)
        pivot.add(lever)

        const plate = new THREE.Mesh(
          new THREE.BoxGeometry(0.048, 0.18, 0.018),
          handleMaterial,
        )
        plate.position.set(latchX, 1.0, hz > 0 ? leafD / 2 + 0.012 : -(leafD / 2 + 0.012))
        pivot.add(plate)
      }
    }

    return pivot
  }

  if (doubleLeaf) {
    const halfW = width / 2
    const leftPivot = buildSingleLeaf(halfW, -1)
    leftPivot.position.x = -width / 2
    door.add(leftPivot)

    const rightPivot = buildSingleLeaf(halfW, 1)
    rightPivot.position.x = width / 2
    door.add(rightPivot)

    doorRegistry?.push({
      kind: 'swing',
      target: leftPivot,
      closedValue: 0,
      openValue: swingSign * Math.PI * 0.42,
    })
    doorRegistry?.push({
      kind: 'swing',
      target: rightPivot,
      closedValue: 0,
      openValue: -swingSign * Math.PI * 0.42,
    })
  } else {
    const leafPivot = buildSingleLeaf(width, -1)
    leafPivot.position.x = -width / 2
    door.add(leafPivot)

    doorRegistry?.push({
      kind: 'swing',
      target: leafPivot,
      closedValue: 0,
      openValue: swingSign * Math.PI * 0.44,
    })
  }

  return door
}

/**
 * Configuration options for {@link createSlidingGlassDoor}.
 */
export interface SlidingGlassDoorOptions {
  /** Total opening width in meters (e.g., `3.0` to `4.2`). */
  width: number
  /** Full floor-to-lintel height in meters (e.g., `2.35`). */
  height: number
  /** Wall thickness in meters. Defaults to `0.24`. */
  wallThickness?: number
  /** Number of sliding/fixed panels (`2` or `3`). Defaults to `3`. */
  panels?: 2 | 3
  /** Optional projecting concrete rain canopy above the patio door. */
  rainHood?: boolean
  hoodDepth?: number
  /** Optional window registry to hook interior pleated linen curtains. */
  windowRegistry?: AnimatedWindowHandle[]
  /** Optional door registry so sliding panels glide open/closed smoothly. */
  doorRegistry?: AnimatedDoorHandle[]
  curtainMaterial?: THREE.Material
  glassMaterial: THREE.Material
  frameMaterial: THREE.Material
  handleMaterial: THREE.Material
  hoodMaterial?: THREE.Material
}

/**
 * Creates a modern full-height Indonesian aluminum sliding glass patio/balcony
 * door (`pintu kaca geser`) with recessed dual floor tracks, fixed and sliding
 * glazed leaves, tall brushed vertical bar handles on both faces, interior
 * pleated linen curtains, and optional rain canopy. Base sits at `y = 0`.
 */
export function createSlidingGlassDoor({
  width,
  height,
  wallThickness = 0.24,
  panels = 3,
  rainHood = false,
  hoodDepth = 0.95,
  windowRegistry,
  doorRegistry,
  curtainMaterial,
  glassMaterial,
  frameMaterial,
  handleMaterial,
  hoodMaterial,
}: SlidingGlassDoorOptions): THREE.Group {
  const group = new THREE.Group()
  group.name = 'detail:sliding-glass-door'

  const jambT = 0.075
  const jambD = wallThickness + 0.08

  // Outer perimeter aluminum frame + recessed double floor track
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(width + jambT * 2, jambT, jambD),
    frameMaterial,
  )
  head.position.set(0, height + jambT / 2, 0)
  group.add(head)

  const floorTrack = new THREE.Mesh(
    new THREE.BoxGeometry(width + jambT * 2, 0.036, jambD + 0.08),
    frameMaterial,
  )
  floorTrack.position.set(0, 0.018, 0.02)
  group.add(floorTrack)

  for (const sx of [-width / 2 - jambT / 2, width / 2 + jambT / 2]) {
    const jamb = new THREE.Mesh(
      new THREE.BoxGeometry(jambT, height + jambT, jambD),
      frameMaterial,
    )
    jamb.position.set(sx, (height + jambT) / 2, 0)
    group.add(jamb)
  }

  const panelW = width / panels
  const panelH = height - 0.04

  const buildGlazedLeaf = (withHandleSide: -1 | 0 | 1): THREE.Group => {
    const leaf = new THREE.Group()
    const stileW = 0.065

    // Top & bottom aluminum rails (thicker bottom rail distinguishes door from window!)
    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(panelW, 0.075, 0.055),
      frameMaterial,
    )
    topRail.position.y = panelH - 0.038
    leaf.add(topRail)

    const botRail = new THREE.Mesh(
      new THREE.BoxGeometry(panelW, 0.12, 0.055),
      frameMaterial,
    )
    botRail.position.y = 0.06
    leaf.add(botRail)

    for (const lx of [-panelW / 2 + stileW / 2, panelW / 2 - stileW / 2]) {
      const stile = new THREE.Mesh(
        new THREE.BoxGeometry(stileW, panelH, 0.055),
        frameMaterial,
      )
      stile.position.set(lx, panelH / 2, 0)
      leaf.add(stile)
    }

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(panelW - stileW * 2, panelH - 0.18, 0.018),
      glassMaterial,
    )
    glass.position.y = panelH / 2 + 0.02
    leaf.add(glass)

    if (withHandleSide !== 0) {
      const hx = withHandleSide * (panelW / 2 - 0.11)
      for (const hz of [-0.065, 0.065]) {
        const pull = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.018, 0.92, 8),
          handleMaterial,
        )
        pull.position.set(hx, 1.12, hz)
        leaf.add(pull)
      }
    }

    return leaf
  }

  if (panels === 3) {
    const leftFixed = buildGlazedLeaf(0)
    leftFixed.position.set(-panelW, 0.03, -0.04)
    group.add(leftFixed)

    const centerSlider = buildGlazedLeaf(1)
    centerSlider.position.set(0, 0.03, 0.03)
    group.add(centerSlider)

    const rightSlider = buildGlazedLeaf(-1)
    rightSlider.position.set(panelW, 0.03, 0.03)
    group.add(rightSlider)

    doorRegistry?.push({
      kind: 'slide',
      target: centerSlider,
      closedValue: 0,
      openValue: -panelW * 0.85,
    })
    doorRegistry?.push({
      kind: 'slide',
      target: rightSlider,
      closedValue: panelW,
      openValue: -panelW * 0.05,
    })
  } else {
    const leftFixed = buildGlazedLeaf(0)
    leftFixed.position.set(-panelW / 2, 0.03, -0.04)
    group.add(leftFixed)

    const rightSlider = buildGlazedLeaf(-1)
    rightSlider.position.set(panelW / 2, 0.03, 0.03)
    group.add(rightSlider)

    doorRegistry?.push({
      kind: 'slide',
      target: rightSlider,
      closedValue: panelW / 2,
      openValue: -panelW * 0.36,
    })
  }

  // Optional interior full-height pleated linen curtains (`-Z`)
  if (curtainMaterial) {
    const interiorZ = -wallThickness / 2 - 0.08
    const track = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.3, 0.035, 0.035),
      frameMaterial,
    )
    track.position.set(0, height + 0.08, interiorZ)
    group.add(track)

    const halfW = (width + 0.24) / 2
    const curtainH = height + 0.08

    const curtainLeft = new THREE.Group()
    curtainLeft.position.set(-halfW, height / 2, interiorZ)
    const leftPanel = new THREE.Mesh(
      new THREE.BoxGeometry(halfW, curtainH, 0.035),
      curtainMaterial,
    )
    leftPanel.position.set(halfW / 2, 0, 0)
    curtainLeft.add(leftPanel)
    group.add(curtainLeft)

    const curtainRight = new THREE.Group()
    curtainRight.position.set(halfW, height / 2, interiorZ)
    const rightPanel = new THREE.Mesh(
      new THREE.BoxGeometry(halfW, curtainH, 0.035),
      curtainMaterial,
    )
    rightPanel.position.set(-halfW / 2, 0, 0)
    curtainRight.add(rightPanel)
    group.add(curtainRight)

    windowRegistry?.push({ curtainLeft, curtainRight })
  }

  if (rainHood && hoodMaterial) {
    const hood = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.55, 0.14, hoodDepth),
      hoodMaterial,
    )
    hood.position.set(0, height + 0.14, wallThickness / 2 + hoodDepth / 2 - 0.04)
    hood.castShadow = true
    hood.receiveShadow = true
    group.add(hood)
  }

  return group
}

/**
 * Configuration options for {@link createSlabWithCutout}.
 */
export interface SlabWithCutoutOptions {
  width: number
  depth: number
  thickness: number
  /** Rectangular cutout hole in local slab XZ coordinates (`x` in `[-w/2, w/2]`, `z` in `[-d/2, d/2]`). */
  cutout: { minX: number; maxX: number; minZ: number; maxZ: number }
  material: THREE.Material
}

/**
 * Creates a horizontal architectural floor slab with a true punched rectangular
 * stairwell cutout so vertical circulation (L1 -> L2 -> L3) reads cleanly.
 * Centered at `(0, 0, 0)` spanning `y in [-thickness/2, +thickness/2]`.
 */
export function createSlabWithCutout({
  width,
  depth,
  thickness,
  cutout,
  material,
}: SlabWithCutoutOptions): THREE.Mesh {
  const hw = width / 2
  const hd = depth / 2

  // Shape lies in XY where shapeY corresponds to -worldZ after rotation.x = -PI/2
  const shape = new THREE.Shape()
  shape.moveTo(-hw, -hd)
  shape.lineTo(hw, -hd)
  shape.lineTo(hw, hd)
  shape.lineTo(-hw, hd)
  shape.closePath()

  const hole = new THREE.Path()
  hole.moveTo(cutout.minX, -cutout.maxZ)
  hole.lineTo(cutout.maxX, -cutout.maxZ)
  hole.lineTo(cutout.maxX, -cutout.minZ)
  hole.lineTo(cutout.minX, -cutout.minZ)
  hole.closePath()
  shape.holes.push(hole)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
  })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, -thickness / 2, 0)

  const mesh = new THREE.Mesh(geo, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

/**
 * Creates an architect-grade ergonomic U-shaped switchback timber & steel
 * staircase (`tangga putar U` following Indonesian residential comfort ratio:
 * ~18.8 cm riser, 26 cm tread, 92 cm flight width) fitting cleanly inside a
 * `2.55 m × 2.1 m` stairwell shaft (`x in [-1.27, +1.27]`, `z in [-1.05, +1.05]`).
 *
 * Climbs cleanly from `(-1.22, 0, +0.52)` heading `+X` along Flight 1 to a
 * generous mid-landing at `(+0.86, h/2, 0)`, then climbs `-X` along Flight 2
 * (`z = -0.52`) arriving flush at `(-1.22, height, -0.52)` with real sloped
 * steel stringers, sloped timber handrails, and tempered glass inner balustrade.
 */
export function createSwitchbackStaircase(
  height: number,
  treadMat: THREE.Material,
  steelMat: THREE.Material,
  glassMat: THREE.Material,
): THREE.Group {
  const group = new THREE.Group()
  group.name = 'detail:switchback-staircase'

  const halfH = height / 2
  const stepsPerFlight = 8
  const stepRise = halfH / (stepsPerFlight + 1)
  const runPerStep = 0.215
  const treadDepth = 0.26
  const flightW = 0.92
  const startX = -1.12

  // Flight 1: climbing +X along z = +0.54
  for (let i = 0; i < stepsPerFlight; i++) {
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(treadDepth, 0.06, flightW),
      treadMat,
    )
    tread.position.set(startX + i * runPerStep, stepRise * (i + 1), 0.54)
    tread.castShadow = true
    tread.receiveShadow = true
    group.add(tread)
  }

  // Spacious mid-landing platform (`0.78m × 2.02m`) at +X end
  const landingX = 0.85
  const landing = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.1, 2.02),
    treadMat,
  )
  landing.position.set(landingX, halfH, 0)
  landing.castShadow = true
  landing.receiveShadow = true
  group.add(landing)

  // Flight 2: climbing -X along z = -0.54 arriving flush at upper floor edge (`-1.25`)
  for (let i = 0; i < stepsPerFlight; i++) {
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(treadDepth, 0.06, flightW),
      treadMat,
    )
    tread.position.set(
      startX + (stepsPerFlight - 1 - i) * runPerStep,
      halfH + stepRise * (i + 1),
      -0.54,
    )
    tread.castShadow = true
    tread.receiveShadow = true
    group.add(tread)
  }

  // Real sloped steel stringer beams (`balok tangga miring`) & sloped handrails for BOTH flights!
  const flightRun = stepsPerFlight * runPerStep
  const flightLen = Math.hypot(flightRun, halfH)
  const slopeAngle = Math.atan2(halfH, flightRun)
  const flightMidX = startX + ((stepsPerFlight - 1) * runPerStep) / 2

  // Flight 1 stringer + sloped handrail (rising +X)
  for (const sz of [0.1, 0.98]) {
    const stringer1 = new THREE.Mesh(
      new THREE.BoxGeometry(flightLen, 0.14, 0.055),
      steelMat,
    )
    stringer1.position.set(flightMidX, halfH / 2 - 0.06, sz)
    stringer1.rotation.z = slopeAngle
    stringer1.castShadow = true
    group.add(stringer1)
  }

  const rail1 = new THREE.Mesh(
    new THREE.BoxGeometry(flightLen + 0.1, 0.05, 0.065),
    treadMat,
  )
  rail1.position.set(flightMidX, halfH / 2 + 0.92, 0.06)
  rail1.rotation.z = slopeAngle
  group.add(rail1)

  // Flight 2 stringer + sloped handrail (rising -X)
  for (const sz of [-0.98, -0.1]) {
    const stringer2 = new THREE.Mesh(
      new THREE.BoxGeometry(flightLen, 0.14, 0.055),
      steelMat,
    )
    stringer2.position.set(flightMidX, halfH + halfH / 2 - 0.06, sz)
    stringer2.rotation.z = -slopeAngle
    stringer2.castShadow = true
    group.add(stringer2)
  }

  const rail2 = new THREE.Mesh(
    new THREE.BoxGeometry(flightLen + 0.1, 0.05, 0.065),
    treadMat,
  )
  rail2.position.set(flightMidX, halfH + halfH / 2 + 0.92, -0.06)
  rail2.rotation.z = -slopeAngle
  group.add(rail2)

  // Vertical newel posts & sleek tempered glass central stair well screen
  for (const px of [startX - 0.08, flightMidX, landingX - 0.36]) {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, height + 0.14, 0.055),
      steelMat,
    )
    post.position.set(px, (height + 0.14) / 2, 0)
    group.add(post)
  }

  const centerGlass = new THREE.Mesh(
    new THREE.BoxGeometry(flightRun + 0.05, height * 0.78, 0.025),
    glassMat,
  )
  centerGlass.position.set(flightMidX, height * 0.56, 0)
  group.add(centerGlass)

  // Mid-landing safety railing along +X edge
  const landingRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.05, 1.96),
    treadMat,
  )
  landingRail.position.set(landingX + 0.36, halfH + 0.95, 0)
  group.add(landingRail)

  const landingGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.88, 1.92),
    glassMat,
  )
  landingGlass.position.set(landingX + 0.36, halfH + 0.48, 0)
  group.add(landingGlass)

  return group
}

/**
 * Creates a vertical rainwater downspout pipe (`pipa talang air`).
 */
export function createRainDownspout(
  height: number,
  material: THREE.Material,
): THREE.Mesh {
  const pipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, height, 10),
    material,
  )
  pipe.position.y = height / 2
  pipe.castShadow = true
  return pipe
}

/**
 * Creates an exterior architectural up-down wall sconce lamp (`lampu dinding`).
 */
export function createWallSconce(
  bodyMat: THREE.Material,
  glowMat: THREE.Material,
): THREE.Group {
  const sconce = new THREE.Group()
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.14), bodyMat)
  sconce.add(body)

  for (const ly of [-0.2, 0.2]) {
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.045, 0.12), glowMat)
    lens.position.y = ly
    sconce.add(lens)
  }
  return sconce
}

/**
 * Creates a modern architectural garden pathway bollard light (`lampu taman bollard`)
 * standing `0.76 m` tall with a charcoal post and warm glowing lantern head.
 */
export function createGardenBollardLamp(
  bodyMat: THREE.Material,
  glowMat: THREE.Material,
): THREE.Group {
  const bollard = new THREE.Group()
  bollard.name = 'lighting:garden-bollard'

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.095, 0.52, 10),
    bodyMat,
  )
  base.position.y = 0.26
  base.castShadow = true
  bollard.add(base)

  const diffuser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.072, 0.18, 12),
    glowMat,
  )
  diffuser.position.y = 0.61
  bollard.add(diffuser)

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.05, 12),
    bodyMat,
  )
  cap.position.y = 0.725
  bollard.add(cap)

  return bollard
}

/**
 * Creates a 4.6m tall badminton court LED floodlight pole (`tiang lampu sorot LED`)
 * with an angled twin-head floodlight housing directed onto the court.
 */
export function createCourtFloodlightPole(
  poleMat: THREE.Material,
  glowMat: THREE.Material,
): THREE.Group {
  const fixture = new THREE.Group()
  fixture.name = 'lighting:court-floodlight'

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.072, 4.5, 10),
    poleMat,
  )
  pole.position.y = 2.25
  pole.castShadow = true
  fixture.add(pole)

  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.06, 0.06),
    poleMat,
  )
  arm.position.set(0.24, 4.46, 0)
  fixture.add(arm)

  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.12, 0.44),
    poleMat,
  )
  housing.position.set(0.48, 4.44, 0)
  housing.rotation.z = -0.35
  fixture.add(housing)

  const ledFace = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.03, 0.38),
    glowMat,
  )
  ledFace.position.set(0.46, 4.38, 0)
  ledFace.rotation.z = -0.35
  fixture.add(ledFace)

  return fixture
}

/**
 * Creates a flush recessed architectural LED ceiling downlight (`lampu downlight`).
 */
export function createCeilingDownlight(
  trimMat: THREE.Material,
  glowMat: THREE.Material,
  radius = 0.14,
): THREE.Group {
  const light = new THREE.Group()
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.03, radius + 0.03, 0.035, 14),
    trimMat,
  )
  light.add(rim)

  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.04, 14),
    glowMat,
  )
  lens.position.y = -0.008
  light.add(lens)

  return light
}

/**
 * Creates a sleek modern linear architectural pendant chandelier (`lampu gantung`)
 * for dining rooms, family rooms, and master suites.
 */
export function createModernPendantLamp(
  rodMat: THREE.Material,
  glowMat: THREE.Material,
  length = 1.45,
): THREE.Group {
  const pendant = new THREE.Group()
  pendant.name = 'lighting:modern-pendant'

  for (const rx of [-length * 0.34, length * 0.34]) {
    const cable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.65, 6),
      rodMat,
    )
    cable.position.set(rx, -0.325, 0)
    pendant.add(cable)
  }

  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.065, 0.095),
    rodMat,
  )
  bar.position.y = -0.66
  pendant.add(bar)

  const diffuser = new THREE.Mesh(
    new THREE.BoxGeometry(length - 0.06, 0.032, 0.075),
    glowMat,
  )
  diffuser.position.y = -0.7
  pendant.add(diffuser)

  return pendant
}

/**
 * Creates a detailed multi-branch tropical shade tree (e.g., Ketapang Kencana /
 * Kamboja Bali) with organic branched trunk and layered multi-tone foliage.
 */
export function createDetailedTropicalTree(
  barkMat: THREE.Material,
  foliageDark: THREE.Material,
  foliageLight: THREE.Material,
  height = 4.4,
): THREE.Group {
  const tree = new THREE.Group()
  tree.name = 'landscape:tropical-tree'

  // Main slightly tapered trunk
  const mainTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.19, height * 0.52, 8),
    barkMat,
  )
  mainTrunk.position.y = height * 0.26
  mainTrunk.castShadow = true
  tree.add(mainTrunk)

  // 3 organic angled upper branches
  const branches: Array<[number, number, number, number]> = [
    [0.35, 0.25, 0.35, 0.22],
    [-0.38, 0.28, -0.32, 0.2],
    [0.12, -0.36, 0.28, -0.28],
  ]
  for (const [bx, bz, rx, rz] of branches) {
    const limb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.095, height * 0.32, 7),
      barkMat,
    )
    limb.position.set(bx * 0.65, height * 0.56, bz * 0.65)
    limb.rotation.set(rz, 0, -rx)
    limb.castShadow = true
    tree.add(limb)
  }

  // Layered Ketapang-style tiered tropical canopy clusters
  const tiers: Array<[number, number, number, number, boolean]> = [
    [0, height * 0.64, 0, height * 0.34, true],
    [0.65, height * 0.72, 0.35, height * 0.24, false],
    [-0.62, height * 0.7, -0.28, height * 0.25, true],
    [0.15, height * 0.76, -0.58, height * 0.22, false],
    [-0.18, height * 0.86, 0.16, height * 0.26, false],
  ]

  for (const [cx, cy, cz, r, dark] of tiers) {
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 1),
      dark ? foliageDark : foliageLight,
    )
    puff.position.set(cx, cy, cz)
    puff.scale.set(1.35, 0.52, 1.35)
    puff.castShadow = true
    puff.receiveShadow = true
    tree.add(puff)
  }

  return tree
}

/**
 * Creates a tall Indonesian tropical palm tree (`Palem Raja / Palem Kuning`)
 * ideal for corner compound planting without obstructing sightlines or courts.
 */
export function createTropicalPalm(
  barkMat: THREE.Material,
  foliageMat: THREE.Material,
  height = 5.2,
): THREE.Group {
  const palm = new THREE.Group()
  palm.name = 'landscape:tropical-palm'

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.16, height, 8),
    barkMat,
  )
  trunk.position.y = height / 2
  trunk.castShadow = true
  palm.add(trunk)

  // Crown shaft + 8 arched palm fronds
  const frondGeo = new THREE.BoxGeometry(0.28, 0.04, 1.75)
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8
    const pivot = new THREE.Group()
    pivot.position.y = height - 0.1
    pivot.rotation.y = angle

    const frond = new THREE.Mesh(frondGeo, foliageMat)
    frond.position.set(0, 0.12, 0.88)
    frond.rotation.x = 0.32 + (i % 2) * 0.14
    frond.castShadow = true
    pivot.add(frond)
    palm.add(pivot)
  }

  return palm
}

/**
 * Creates an official doubles badminton court (`13.4 m × 6.1 m`) with textured
 * BWF lines, two steel posts, and a taut mesh net at `y = 1.55 m`.
 */
export function createBadmintonCourt(
  courtMat: THREE.Material,
  postMat: THREE.Material,
  netMat: THREE.Material,
): THREE.Group {
  const court = new THREE.Group()
  court.name = 'backyard:badminton-court'

  // Textured anti-slip court slab (15.0m x 7.5m including outer run-off border)
  const slab = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.08, 7.5), courtMat)
  slab.position.y = 0.04
  slab.receiveShadow = true
  court.add(slab)

  // Two official 1.55m net posts along center line (`x = 0`, `z = ±3.15`)
  for (const pz of [-3.18, 3.18]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.035, 1.55, 8),
      postMat,
    )
    post.position.set(0, 0.08 + 0.775, pz)
    post.castShadow = true
    court.add(post)
  }

  // White top tape + translucent mesh net (height 0.76m spanning 0.79m..1.55m)
  const netMesh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.74, 6.26), netMat)
  netMesh.position.set(0, 0.08 + 1.15, 0)
  court.add(netMesh)

  const topTape = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.06, 6.32),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }),
  )
  topTape.position.set(0, 0.08 + 1.53, 0)
  court.add(topTape)

  return court
}
