import { createServerOnlyFn } from '@tanstack/react-start'
import type { ProjectPreset, SavePresetInput } from '~/platform/types'
import { createServerId, sleepOnServer } from '~/platform/server/runtime.server'

const INITIAL_PRESETS: ProjectPreset[] = [
  {
    id: 'preset_pavilion_golden',
    projectSlug: 'modern-pavilion',
    name: 'Golden Hour Showcase',
    author: 'Rio',
    params: {
      lighting: 'golden',
      roofCutaway: false,
      wireframe: false,
      poolShimmer: true,
    },
    createdAt: '2026-12-26T10:00:00.000Z',
  },
  {
    id: 'preset_pavilion_plan',
    projectSlug: 'modern-pavilion',
    name: 'Interior Cutaway Inspection',
    author: 'Rio',
    params: {
      lighting: 'noon',
      roofCutaway: true,
      wireframe: false,
      poolShimmer: true,
    },
    createdAt: '2026-12-26T11:15:00.000Z',
  },
  {
    id: 'preset_tower_night',
    projectSlug: 'courtyard-tower',
    name: 'Twilight Terrace Study',
    author: 'Rio',
    params: {
      floors: 6,
      twistDeg: 10,
      lighting: 'night',
      wireframe: false,
    },
    createdAt: '2026-12-26T12:00:00.000Z',
  },
]

const presetStore: ProjectPreset[] = structuredClone(INITIAL_PRESETS)

/**
 * Lists saved presets for a specific playground project.
 * Replace this in-memory adapter with Postgres, Turso, Supabase, or D1
 * without changing any route or project component signatures.
 */
export const listPresetsForProject = createServerOnlyFn(
  (projectSlug: string): ProjectPreset[] => {
    return presetStore.filter((preset) => preset.projectSlug === projectSlug)
  },
)

/**
 * Persists a new project preset on the server.
 */
export const savePresetOnServer = createServerOnlyFn(
  (input: SavePresetInput): ProjectPreset => {
    const preset: ProjectPreset = {
      id: createServerId('preset'),
      projectSlug: input.projectSlug,
      name: input.name,
      author: input.author,
      params: input.params,
      createdAt: new Date().toISOString(),
    }
    presetStore.unshift(preset)
    return preset
  },
)

/**
 * Simulates an asynchronous server telemetry/insights query used to demonstrate
 * out-of-order streaming SSR on the homepage playground manager.
 */
export const getPlaygroundInsightsFromServer = createServerOnlyFn(async () => {
  await sleepOnServer(260)
  return {
    totalSavedPresets: presetStore.length,
    latestPreset: presetStore[0] ?? null,
    streamedAt: new Date().toISOString(),
  }
})
