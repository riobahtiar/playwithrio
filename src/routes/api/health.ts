import { createFileRoute } from '@tanstack/react-router'
import { readServerRuntimeInfo } from '~/platform/server/runtime.server'
import { PROJECT_MANIFESTS } from '~/projects/registry'

/**
 * Portable JSON health endpoint (`/api/health`) running identically on Bun
 * in local development and Netlify Functions in production.
 */
export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: async () => {
        const runtime = readServerRuntimeInfo()
        return Response.json({
          ok: true,
          service: 'playwithrio',
          projectsCount: PROJECT_MANIFESTS.length,
          runtime,
        })
      },
    },
  },
})
