/**
 * Reusable Three.js kit (`~/kits/three`).
 *
 * Provides shared WebGL stage hosting, lighting rigs, calibrated architectural
 * PBR materials, and ground/environment helpers for 3D, architecture, and game projects.
 */
export {
  ThreeStage,
  type ThreeStageContext,
  type ThreeStageHandlers,
  type ThreeStageProps,
} from './ThreeStage'
export {
  createStudioLighting,
  type LightingPreset,
  type StudioLightingRig,
} from './lighting'
export {
  createArchitecturalMaterials,
  disposeObjectTree,
  type ArchitecturalMaterialPalette,
} from './materials'
export { createArchitecturalGround, type GroundOptions } from './environment'
