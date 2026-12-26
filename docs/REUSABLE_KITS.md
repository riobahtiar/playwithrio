# Reusable Kits & Cross-Project Sharing

PlayWithRio is designed so projects never have to rebuild common infrastructure from scratch—and so designs can cleanly share domain components with one another.

## Tier 1: Shared Kits (`src/kits/`)

Shared kits are foundational modules safe for **any** project to import.

### `~/kits/three`
- **`ThreeStage`**: Managed `THREE.WebGLRenderer`, `PerspectiveCamera`, optional damped `OrbitControls`, `ResizeObserver`, clamped `requestAnimationFrame` delta loop, ACES tone mapping, soft shadows, and full GPU disposal on unmount.
- **`createStudioLighting`**: Pre-calibrated `morning`, `noon`, `golden`, and `night` architectural/studio shadow rigs with live `applyPreset(preset, scene)` switching.
- **`createArchitecturalMaterials`**: Shared PBR material palette (`concrete`, `warmTimber`, `darkSteel`, `plaster`, `water`, `glass`, `accentEmissive`) with `setWireframe()` and `dispose()`.
- **`createArchitecturalGround`**: Shadow-receiving ground plane with an optional metric grid.
- **`disposeObjectTree`**: Recursive geometry/material cleanup helper.

### `~/kits/canvas2d`
- **`Canvas2DStage`**: HiDPI `<canvas>` host handling `devicePixelRatio` scaling, `ResizeObserver`, and a clamped animation frame loop.

### `~/kits/ui`
- **`StageShell`**: Responsive 8/4 split layout pairing a full-size viewport (plus optional top-left HUD overlay) with a structured controls sidebar.
- **`ControlSection`, `RangeControl`, `SegmentedControl`, `ToggleControl`**: Accessible inspector controls with proper `<label>`, `<fieldset>`, and `<legend>` semantics.
- **`CategoryBadge`, `EngineBadge`, `ProjectStatusBadge`, `SsrModeBadge`**: Non-color-only status and metadata badges.

---

## Tier 2: Cross-Project Public Exports (`exports.ts`)

Sometimes **Project B** wants a specific architectural element, shader, or physics module created for **Project A** (e.g., a glass curtain wall, staircase generator, or procedural tree).

### Rules for Cross-Project Reuse
1. Expose shared helpers from **Project A** via `src/projects/<slug-a>/exports.ts`.
2. Add full English JSDoc and list each export in `src/projects/<slug-a>/meta.ts` under `reusableExports` so it automatically appears on the `/kits` directory page.
3. Import in **Project B** strictly from `~/projects/<slug-a>/exports`:
   ```ts
   import {
     createArchitecturalSlab,
     createGlassCurtainWall,
   } from '~/projects/modern-pavilion/exports'
   ```
4. **Never** import internal scene components (`index.tsx`) from another project, and never introduce circular imports between two `exports.ts` files.

### Live Example in This Repo
- **Producer:** `src/projects/modern-pavilion/exports.ts` exports `createArchitecturalSlab`, `createGlassCurtainWall`, and `createTimberColonnade`.
- **Consumer:** `src/projects/courtyard-tower/index.tsx` imports all three to assemble its multi-story parametric residential tower.

### When to Promote to `src/kits/`
Move a helper from `src/projects/<slug>/exports.ts` into `src/kits/<domain>/` once:
- Three or more projects depend on it, **or**
- Projects from different categories (e.g., both `architecture` and `game`) need it.
