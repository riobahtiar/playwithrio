# Creating a New Playground Project

Follow this guide whenever you add a new 3D demo, architectural house study, mini-game, 2D generative design, or animation lab to **PlayWithRio**.

## Folder Structure

Every project lives in its own kebab-case folder under `src/projects/<slug>/`:

```text
src/projects/my-new-project/
├── meta.ts      # Required: serializable ProjectManifest (no DOM/Three.js imports)
├── index.tsx    # Required: default-exported React component (lazy-loaded)
└── exports.ts   # Optional: public reusable primitives for other projects
```

## Step 1: Define `meta.ts`

Keep `meta.ts` strictly data-only so SSR loaders can read it without loading WebGL libraries.

```ts
import type { ProjectManifest } from '~/platform/types'

/**
 * Project manifest for My New Project.
 */
export const myNewProjectMeta: ProjectManifest = {
  slug: 'my-new-project',
  title: 'My New Project',
  summary: 'Concise one-sentence overview shown on the catalog card and SEO meta.',
  category: 'architecture', // 'architecture' | '3d' | 'game' | '2d-design' | 'animation'
  engine: 'three.js',       // 'three.js' | 'canvas-2d' | 'svg' | 'css'
  status: 'prototype',      // 'prototype' | 'interactive' | 'featured'
  tags: ['house', 'lighting', 'study'],
  featured: false,
  createdAt: '2026-12-26',
  accent: 'teal',           // 'teal' | 'amber' | 'indigo' | 'rose' | 'emerald'
  uses: [
    '~/kits/three (ThreeStage, createStudioLighting)',
    '~/kits/ui (StageShell, ControlSection)',
  ],
}
```

## Step 2: Implement `index.tsx`

Use `StageShell` from `~/kits/ui` and either `ThreeStage` (`~/kits/three`) or `Canvas2DStage` (`~/kits/canvas2d`).

```tsx
import { useCallback } from 'react'
import * as THREE from 'three'
import {
  ThreeStage,
  createArchitecturalGround,
  createStudioLighting,
  type ThreeStageContext,
} from '~/kits/three'
import { ControlSection, StageShell } from '~/kits/ui'
import type { PlaygroundProjectProps } from '~/projects/registry'

/**
 * Interactive stage for My New Project.
 */
export default function MyNewProject(_props: PlaygroundProjectProps) {
  const handleSetup = useCallback(({ scene }: ThreeStageContext) => {
    const rig = createStudioLighting('noon')
    rig.applyPreset('noon', scene)
    scene.add(rig.group)
    scene.add(createArchitecturalGround())

    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(2, 2, 2),
      new THREE.MeshStandardMaterial({ color: 0x0f766e }),
    )
    mesh.position.y = 1
    mesh.castShadow = true
    scene.add(mesh)

    return {
      onFrame: (delta) => {
        mesh.rotation.y += delta * 0.5
      },
      onDispose: () => {
        // Dispose any standalone materials/textures not automatically attached to the scene
      },
    }
  }, [])

  return (
    <StageShell
      controlsLabel="My New Project controls"
      stage={
        <ThreeStage
          ariaLabel="Interactive 3D scene for My New Project"
          onSetup={handleSetup}
        />
      }
      controls={
        <ControlSection title="Parameters">
          <p className="text-xs text-slate-600">Add sliders or toggles here.</p>
        </ControlSection>
      }
    />
  )
}
```

## Step 3: Register in `src/projects/registry.ts`

1. Import `myNewProjectMeta` and add it to `PROJECT_MANIFESTS`.
2. Add the lazy import entry to `PROJECT_LOADERS`:

```ts
'my-new-project': () => import('~/projects/my-new-project'),
```

That's it—the homepage catalog (`/`), category filters, search, `/kits` directory, and `/projects/my-new-project` stage route automatically discover it.

## Step 4: Verify

```bash
bun run check
```
