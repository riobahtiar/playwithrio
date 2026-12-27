import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  useRouterState,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import appCss from '~/styles/app.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'PlayWithRio — Interactive 3D, Architecture, Games & 2D Playground' },
      {
        name: 'description',
        content:
          'Interactive creative playground showcasing 3D architecture studies, mini-games, generative 2D design, and motion experiments.',
      },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  component: RootLayout,
  errorComponent: RootErrorComponent,
  notFoundComponent: RootNotFoundComponent,
})

function RootLayout() {
  const isStageRoute = useRouterState({
    select: (state) =>
      state.matches.some(
        (match) =>
          match.routeId === '/projects/$slug' && match.status !== 'notFound',
      ),
  })

  return (
    <RootDocument>
      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-30 h-15 border-b border-slate-200/90 bg-white/95 backdrop-blur">
          <div
            className={`mx-auto flex h-full items-center justify-between gap-4 px-4 sm:px-6 ${
              isStageRoute ? 'max-w-none' : 'max-w-7xl'
            }`}
          >
            <Link
              to="/"
              search={{}}
              className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-slate-900"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 font-mono text-xs font-bold text-white"
              >
                PR
              </span>
              <span>PlayWithRio</span>
            </Link>

            <nav aria-label="Primary">
              <ul className="flex items-center gap-1">
                <li>
                  <Link
                    to="/"
                    search={{}}
                    activeOptions={{ exact: true }}
                    className="nav-link"
                    activeProps={{ 'aria-current': 'page' }}
                  >
                    Explore
                  </Link>
                </li>
                <li>
                  <Link
                    to="/docs"
                    className="nav-link"
                    activeProps={{ 'aria-current': 'page' }}
                  >
                    Docs
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </header>

        <main
          className={
            isStageRoute
              ? 'flex-1 w-full'
              : 'mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6'
          }
        >
          <Outlet />
        </main>

        {!isStageRoute && (
          <footer className="border-t border-slate-200/80 bg-white">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:px-6">
              <p>PlayWithRio — Interactive 3D, Architecture, Games, 2D &amp; Motion</p>
              <Link
                to="/docs"
                className="text-slate-500 transition hover:text-slate-900"
              >
                Documentation
              </Link>
            </div>
          </footer>
        )}
      </div>
    </RootDocument>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootErrorComponent({ error, reset }: ErrorComponentProps) {
  return (
    <RootDocument>
      <main className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-xl border border-rose-200 bg-white p-6 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
            Error
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {error instanceof Error ? error.message : 'An unexpected error occurred.'}
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Try again
            </button>
            <Link
              to="/"
              search={{}}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back to Explore
            </Link>
          </div>
        </div>
      </main>
    </RootDocument>
  )
}

function RootNotFoundComponent() {
  return (
    <section className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The interactive project or page you requested could not be found.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          to="/"
          search={{}}
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          Explore Playground
        </Link>
      </div>
    </section>
  )
}
