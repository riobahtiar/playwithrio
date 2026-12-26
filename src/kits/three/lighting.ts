import * as THREE from 'three'

/**
 * Time-of-day presets for architectural and studio Three.js scenes.
 */
export type LightingPreset = 'morning' | 'noon' | 'golden' | 'night'

/**
 * Handle returned by `createStudioLighting` allowing live preset switching
 * without recreating the scene or renderer.
 */
export interface StudioLightingRig {
  /** Root group containing all rig lights; add directly to your `THREE.Scene`. */
  group: THREE.Group
  /** Primary shadow-casting directional sun/key light. */
  sunLight: THREE.DirectionalLight
  /** Ambient hemisphere sky/ground bounce light. */
  hemiLight: THREE.HemisphereLight
  /** Soft rim/fill directional light to lift architectural shadow detail. */
  fillLight: THREE.DirectionalLight
  /** Updates light colors, intensities, sun angle, and optional scene background/fog. */
  applyPreset: (preset: LightingPreset, scene?: THREE.Scene) => void
}

const LIGHTING_CONFIGS: Record<
  LightingPreset,
  {
    bg: number
    fog: number
    sunColor: number
    sunIntensity: number
    sunPos: [number, number, number]
    hemiSky: number
    hemiGround: number
    hemiIntensity: number
    fillColor: number
    fillIntensity: number
  }
> = {
  morning: {
    bg: 0xe8f1f8,
    fog: 0xe8f1f8,
    sunColor: 0xfff3db,
    sunIntensity: 2.1,
    sunPos: [14, 11, 10],
    hemiSky: 0xcbe4ff,
    hemiGround: 0x9ca3af,
    hemiIntensity: 0.9,
    fillColor: 0xbae6fd,
    fillIntensity: 0.55,
  },
  noon: {
    bg: 0xf1f5f9,
    fog: 0xf1f5f9,
    sunColor: 0xffffff,
    sunIntensity: 2.5,
    sunPos: [8, 22, 12],
    hemiSky: 0xe2e8f0,
    hemiGround: 0x94a3b8,
    hemiIntensity: 1.0,
    fillColor: 0xe0f2fe,
    fillIntensity: 0.45,
  },
  golden: {
    bg: 0xfbe7d3,
    fog: 0xfbe7d3,
    sunColor: 0xffb36b,
    sunIntensity: 2.6,
    sunPos: [-18, 6.5, 11],
    hemiSky: 0xfed7aa,
    hemiGround: 0x57534e,
    hemiIntensity: 0.75,
    fillColor: 0x93c5fd,
    fillIntensity: 0.4,
  },
  night: {
    bg: 0x0b1120,
    fog: 0x0b1120,
    sunColor: 0x93c5fd,
    sunIntensity: 0.9,
    sunPos: [-10, 16, -12],
    hemiSky: 0x1e293b,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.65,
    fillColor: 0x38bdf8,
    fillIntensity: 0.35,
  },
}

/**
 * Creates a reusable, shadow-configured architectural and studio lighting rig.
 *
 * @param initialPreset - Starting time-of-day preset (defaults to `'noon'`).
 * @param shadowExtent - Half-size of the orthographic shadow frustum in world units.
 * @returns A {@link StudioLightingRig} whose `group` can be added to any `THREE.Scene`.
 */
export function createStudioLighting(
  initialPreset: LightingPreset = 'noon',
  shadowExtent = 18,
): StudioLightingRig {
  const group = new THREE.Group()
  group.name = 'kit:studio-lighting'

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.9)
  group.add(hemiLight)

  const sunLight = new THREE.DirectionalLight(0xffffff, 2.2)
  sunLight.castShadow = true
  sunLight.shadow.mapSize.set(2048, 2048)
  sunLight.shadow.camera.near = 1
  sunLight.shadow.camera.far = 65
  sunLight.shadow.camera.left = -shadowExtent
  sunLight.shadow.camera.right = shadowExtent
  sunLight.shadow.camera.top = shadowExtent
  sunLight.shadow.camera.bottom = -shadowExtent
  sunLight.shadow.bias = -0.0004
  group.add(sunLight)

  const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.45)
  fillLight.position.set(-12, 8, -10)
  group.add(fillLight)

  const applyPreset = (preset: LightingPreset, scene?: THREE.Scene) => {
    const cfg = LIGHTING_CONFIGS[preset]
    sunLight.color.setHex(cfg.sunColor)
    sunLight.intensity = cfg.sunIntensity
    sunLight.position.set(...cfg.sunPos)

    hemiLight.color.setHex(cfg.hemiSky)
    hemiLight.groundColor.setHex(cfg.hemiGround)
    hemiLight.intensity = cfg.hemiIntensity

    fillLight.color.setHex(cfg.fillColor)
    fillLight.intensity = cfg.fillIntensity

    if (scene) {
      scene.background = new THREE.Color(cfg.bg)
      scene.fog = new THREE.Fog(cfg.fog, 28, 78)
    }
  }

  applyPreset(initialPreset)

  return {
    group,
    sunLight,
    hemiLight,
    fillLight,
    applyPreset,
  }
}
