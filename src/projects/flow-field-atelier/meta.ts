import type { ProjectManifest } from '~/platform/types'

/**
 * Project manifest for Flow Field Atelier, a generative 2D design studio.
 */
export const flowFieldAtelierMeta: ProjectManifest = {
  slug: 'flow-field-atelier',
  title: 'Flow Field Atelier',
  summary:
    'Generative 2D vector-field composition studio on HiDPI Canvas. Tune turbulence, particle density, and curated color palettes, then export artwork directly to PNG.',
  category: '2d-design',
  engine: 'canvas-2d',
  status: 'featured',
  tags: ['generative', 'poster', 'canvas', 'png-export'],
  featured: false,
  createdAt: '2026-12-26',
  accent: 'rose',
  uses: [
    '~/kits/canvas2d (Canvas2DStage)',
    '~/kits/ui (StageShell, ControlSection, RangeControl, SegmentedControl)',
  ],
}
