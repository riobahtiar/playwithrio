import type { ProjectManifest } from '~/platform/types'

/**
 * Project manifest for the Modern Pavilion 3D architectural house study.
 */
export const modernPavilionMeta: ProjectManifest = {
  slug: 'modern-pavilion',
  title: 'Modern Cantilever Pavilion',
  summary:
    'Interactive 3D modernist house study featuring cantilevered concrete slabs, floor-to-ceiling glazing, timber colonnade, reflective pool, roof cutaway, and time-of-day lighting.',
  category: 'architecture',
  engine: 'three.js',
  status: 'featured',
  tags: ['house', 'architecture', 'lighting', 'interior', 'pbr'],
  featured: true,
  createdAt: '2026-12-26',
  accent: 'amber',
  uses: [
    '~/kits/three (ThreeStage, createStudioLighting, createArchitecturalMaterials, createArchitecturalGround)',
    '~/kits/ui (StageShell, ControlSection, SegmentedControl, ToggleControl)',
  ],
  reusableExports: [
    {
      symbol: 'createArchitecturalSlab',
      importPath: '~/projects/modern-pavilion/exports',
      description:
        'Parametric concrete floor/roof slab with shadow configuration.',
    },
    {
      symbol: 'createGlassCurtainWall',
      importPath: '~/projects/modern-pavilion/exports',
      description:
        'Mullioned floor-to-ceiling glass curtain wall reusable across residential and tower designs.',
    },
    {
      symbol: 'createTimberColonnade',
      importPath: '~/projects/modern-pavilion/exports',
      description:
        'Repeating vertical timber louver/column screen for facades and courtyards.',
    },
  ],
  capabilities: {
    supportsPresets: true,
  },
}
