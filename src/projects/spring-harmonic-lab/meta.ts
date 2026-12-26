import type { ProjectManifest } from '~/platform/types'

/**
 * Project manifest for Spring Harmonic Lab, an interactive animation physics study.
 */
export const springHarmonicLabMeta: ProjectManifest = {
  slug: 'spring-harmonic-lab',
  title: 'Spring Harmonic Lab',
  summary:
    'Interactive coupled-spring physics and harmonic motion workbench. Adjust stiffness, damping, and phase offset or trigger live impulses to study motion curves.',
  category: 'animation',
  engine: 'canvas-2d',
  status: 'interactive',
  tags: ['motion', 'spring-physics', 'easing', 'waves'],
  featured: false,
  createdAt: '2026-12-26',
  accent: 'emerald',
  uses: [
    '~/kits/canvas2d (Canvas2DStage)',
    '~/kits/ui (StageShell, ControlSection, RangeControl, ToggleControl)',
  ],
}
