import { createServerOnlyFn } from '@tanstack/react-start'
import type { AuthSession } from '~/platform/types'

/**
 * Server-only authentication session boundary.
 *
 * Currently returns an anonymous guest session so the playground works out of
 * the box with zero external credentials. When you integrate Better Auth,
 * Clerk, Lucia, or custom JWT cookies, replace only the body of this function—
 * individual projects and routes continue reading the typed {@link AuthSession}.
 */
export const getServerAuthSession = createServerOnlyFn(
  async (): Promise<AuthSession> => {
    const devUser = process.env.PLAYGROUND_DEV_USER
    if (devUser) {
      return {
        authenticated: true,
        user: {
          id: 'usr_dev',
          name: devUser,
          role: 'creator',
        },
      }
    }

    return {
      authenticated: false,
      user: null,
    }
  },
)
