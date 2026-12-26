import type { ProjectManifest } from '~/platform/types'

/**
 * Project manifest for Orbital Lane Runner, a 3D Three.js arcade mini-game.
 */
export const orbitalRunnerMeta: ProjectManifest = {
  slug: 'orbital-runner',
  title: 'Orbital Lane Runner',
  summary:
    'Fast-paced 3D arcade dodging game built on the shared ThreeStage kit. Switch lanes with A/D or arrow keys, dodge incoming monoliths, and push your high score.',
  category: 'game',
  engine: 'three.js',
  status: 'interactive',
  tags: ['arcade', '3d-game', 'keyboard', 'procedural'],
  featured: true,
  createdAt: '2026-12-26',
  accent: 'indigo',
  uses: [
    '~/kits/three (ThreeStage, createStudioLighting)',
    '~/kits/ui (StageShell, ControlSection, RangeControl)',
  ],
}
