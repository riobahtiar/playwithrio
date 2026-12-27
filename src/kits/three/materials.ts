import * as THREE from 'three'

/**
 * Shared architectural and design PBR material palette.
 * Projects can instantiate this palette once and dispose it cleanly on unmount.
 */
export interface ArchitecturalMaterialPalette {
  concrete: THREE.MeshStandardMaterial
  warmTimber: THREE.MeshStandardMaterial
  darkSteel: THREE.MeshStandardMaterial
  plaster: THREE.MeshStandardMaterial
  water: THREE.MeshPhysicalMaterial
  glass: THREE.MeshPhysicalMaterial
  accentEmissive: THREE.MeshStandardMaterial
  /** Toggles wireframe rendering across solid architectural materials. */
  setWireframe: (enabled: boolean) => void
  /** Releases GPU material resources. */
  dispose: () => void
}

/**
 * Creates a reusable set of calibrated PBR materials suited for house designs,
 * pavilions, towers, and spatial studies.
 *
 * @returns An {@link ArchitecturalMaterialPalette} with helper methods.
 */
export function createArchitecturalMaterials(): ArchitecturalMaterialPalette {
  const concrete = new THREE.MeshStandardMaterial({
    color: 0xd6d3d1,
    roughness: 0.88,
    metalness: 0.04,
  })

  const warmTimber = new THREE.MeshStandardMaterial({
    color: 0xb07d4f,
    roughness: 0.68,
    metalness: 0.05,
  })

  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.38,
    metalness: 0.72,
  })

  const plaster = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.9,
    metalness: 0.02,
  })

  const water = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.12,
    metalness: 0.08,
    transmission: 0.55,
    thickness: 0.5,
    transparent: true,
    opacity: 0.86,
  })

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.72,
    thickness: 0.25,
    transparent: true,
    opacity: 0.55,
  })

  const accentEmissive = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.9,
    roughness: 0.4,
  })

  const allMaterials: THREE.Material[] = [
    concrete,
    warmTimber,
    darkSteel,
    plaster,
    water,
    glass,
    accentEmissive,
  ]

  return {
    concrete,
    warmTimber,
    darkSteel,
    plaster,
    water,
    glass,
    accentEmissive,
    setWireframe(enabled: boolean) {
      concrete.wireframe = enabled
      warmTimber.wireframe = enabled
      darkSteel.wireframe = enabled
      plaster.wireframe = enabled
    },
    dispose() {
      for (const mat of allMaterials) {
        mat.dispose()
      }
    },
  }
}

/**
 * Recursively disposes geometries and materials inside a `THREE.Object3D` tree.
 * Always call this during project teardown to avoid WebGL memory leaks when switching demos.
 *
 * @param root - Scene or group to clean up.
 */
export function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.Line ||
      obj instanceof THREE.Points
    ) {
      obj.geometry.dispose()
      if (Array.isArray(obj.material)) {
        for (const material of obj.material) {
          material.dispose()
        }
      } else {
        obj.material.dispose()
      }
    }
  })
}
