import * as THREE from 'three'
import type { ArchitecturalMaterialPalette } from '~/kits/three'

/**
 * Public reusable architectural primitives exported from `modern-pavilion`.
 *
 * Other architectural or game projects may import from
 * `~/projects/modern-pavilion/exports` without coupling to internal scene state.
 */

export interface ArchitecturalSlabOptions {
  width: number
  depth: number
  thickness?: number
  material: THREE.Material
}

/**
 * Creates a shadow-casting architectural concrete/timber floor or roof slab.
 */
export function createArchitecturalSlab({
  width,
  depth,
  thickness = 0.32,
  material,
}: ArchitecturalSlabOptions): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, thickness, depth),
    material,
  )
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

export interface GlassCurtainWallOptions {
  /** Total span width of the glazing wall. */
  width: number
  /** Wall height in world units. */
  height: number
  /** Number of vertical dark-steel mullion bays. Defaults to `4`. */
  bays?: number
  /** Shared architectural material palette. */
  materials: Pick<ArchitecturalMaterialPalette, 'glass' | 'darkSteel'>
}

/**
 * Creates a mullioned floor-to-ceiling architectural glass curtain wall.
 * Positioned with its base at `y = 0` and centered along `x`.
 */
export function createGlassCurtainWall({
  width,
  height,
  bays = 4,
  materials,
}: GlassCurtainWallOptions): THREE.Group {
  const group = new THREE.Group()
  group.name = 'export:glass-curtain-wall'

  const pane = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.08),
    materials.glass,
  )
  pane.position.y = height / 2
  group.add(pane)

  const frameThickness = 0.09
  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(width + frameThickness, frameThickness, 0.14),
    materials.darkSteel,
  )
  topRail.position.y = height - frameThickness / 2
  topRail.castShadow = true
  group.add(topRail)

  const bottomRail = new THREE.Mesh(
    new THREE.BoxGeometry(width + frameThickness, frameThickness, 0.14),
    materials.darkSteel,
  )
  bottomRail.position.y = frameThickness / 2
  group.add(bottomRail)

  const mullionCount = Math.max(1, bays)
  for (let i = 0; i <= mullionCount; i++) {
    const x = -width / 2 + (width / mullionCount) * i
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, height, 0.14),
      materials.darkSteel,
    )
    mullion.position.set(x, height / 2, 0)
    mullion.castShadow = true
    group.add(mullion)
  }

  return group
}

export interface TimberColonnadeOptions {
  /** Number of vertical timber louvers/columns. */
  count: number
  /** Center-to-center spacing along the X axis. */
  spacing: number
  /** Column height in world units. */
  height: number
  /** Column thickness `[width, depth]`. Defaults to `[0.16, 0.28]`. */
  profile?: [number, number]
  /** Timber or steel material. */
  material: THREE.Material
}

/**
 * Creates a rhythmic timber colonnade / louver facade screen centered along X
 * with its base resting at `y = 0`.
 */
export function createTimberColonnade({
  count,
  spacing,
  height,
  profile = [0.16, 0.28],
  material,
}: TimberColonnadeOptions): THREE.Group {
  const group = new THREE.Group()
  group.name = 'export:timber-colonnade'

  const totalSpan = Math.max(count - 1, 0) * spacing
  const geometry = new THREE.BoxGeometry(profile[0], height, profile[1])

  for (let i = 0; i < count; i++) {
    const column = new THREE.Mesh(geometry, material)
    column.position.set(-totalSpan / 2 + i * spacing, height / 2, 0)
    column.castShadow = true
    column.receiveShadow = true
    group.add(column)
  }

  return group
}
