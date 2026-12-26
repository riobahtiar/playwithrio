import { createFileRoute } from '@tanstack/react-router'
import { readServerRuntimeInfo } from '~/server/runtime.server'

export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: async () => {
        const runtime = readServerRuntimeInfo()
        return Response.json({
          ok: true,
          service: 'playwithrio',
          runtime,
        })
      },
    },
  },
})
