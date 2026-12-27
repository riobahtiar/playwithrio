import { createFileRoute, redirect } from '@tanstack/react-router'

/**
 * Legacy `/kits` route redirects to `/docs` where all technical kits and
 * cross-project export references now live.
 */
export const Route = createFileRoute('/kits')({
  beforeLoad: () => {
    throw redirect({ to: '/docs' })
  },
})
