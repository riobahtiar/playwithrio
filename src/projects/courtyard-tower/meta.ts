import type { ProjectManifest } from '~/platform/types'

/**
 * Project manifest for the Courtyard Terraced Tower.
 * Explicitly demonstrates cross-project reuse by importing architectural
 * primitives exported from `modern-pavilion/exports.ts`.
 */
export const courtyardTowerMeta: ProjectManifest = {
  slug: 'courtyard-tower',
  title: 'Terraced Courtyard Tower',
  summary:
    'Parametric multi-story residential tower demonstrating cross-project reuse by composing slabs and curtain walls exported from Modern Cantilever Pavilion.',
  category: 'architecture',
  engine: 'three.js',
  status: 'interactive',
  tags: ['tower', 'parametric', 'cross-project-reuse', 'architecture'],
  featured: true,
  createdAt: '2026-12-26',
  accent: 'teal',
  uses: [
    '~/kits/three (ThreeStage, createStudioLighting, createArchitecturalMaterials, createArchitecturalGround)',
    '~/projects/modern-pavilion/exports (createArchitecturalSlab, createGlassCurtainWall, createTimberColonnade)',
    '~/kits/ui (StageShell, ControlSection, RangeControl, SegmentedControl)',
  ],
  capabilities: {
    supportsPresets: true,
  },
}
