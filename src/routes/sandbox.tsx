import { createFileRoute, redirect } from '@tanstack/react-router'

/**
 * Legacy `/sandbox` route redirects to `/docs` where the technical
 * server-boundary tester now lives.
 */
export const Route = createFileRoute('/sandbox')({
  beforeLoad: () => {
    throw redirect({ to: '/docs' })
  },
})
