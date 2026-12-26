import * as THREE from 'three'

export interface GroundOptions {
  /** Total width/depth of the ground plane in world units. Defaults to `64`. */
  size?: number
  /** Ground surface color hex. Defaults to `0xe2e8f0`. */
  color?: number
  /** Whether to overlay a subtle architectural metric grid. Defaults to `true`. */
  showGrid?: boolean
  /** Number of grid divisions. Defaults to `32`. */
  gridDivisions?: number
}

/**
 * Creates a reusable shadow-receiving ground plane with an optional metric grid.
 *
 * @param options - Ground dimensions, color, and grid configuration.
 * @returns A `THREE.Group` positioned at `y = 0`.
 */
export function createArchitecturalGround(
  options: GroundOptions = {},
): THREE.Group {
  const {
    size = 64,
    color = 0xe2e8f0,
    showGrid = true,
    gridDivisions = 32,
  } = options

  const group = new THREE.Group()
  group.name = 'kit:architectural-ground'

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.94,
      metalness: 0.02,
    }),
  )
  plane.rotation.x = -Math.PI / 2
  plane.receiveShadow = true
  group.add(plane)

  if (showGrid) {
    const grid = new THREE.GridHelper(size, gridDivisions, 0x94a3b8, 0xcbd5e1)
    grid.position.y = 0.01
    const gridMat = grid.material
    if (!Array.isArray(gridMat)) {
      gridMat.opacity = 0.45
      gridMat.transparent = true
    }
    group.add(grid)
  }

  return group
}
