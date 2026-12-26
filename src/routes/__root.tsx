import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import appCss from '~/styles/app.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'PlayWithRio — 3D, Architecture, Game & 2D Creative Playground' },
      {
        name: 'description',
        content:
          'Modular TanStack Start playground managing interactive Three.js architecture studies, 3D games, generative 2D design, and animation labs with reusable kits.',
      },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  component: RootLayout,
  errorComponent: RootErrorComponent,
  notFoundComponent: RootNotFoundComponent,
})

function RootLayout() {
  return (
    <RootDocument>
      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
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
              <span className="hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-normal text-slate-600 sm:inline">
                Creative Playground
              </span>
            </Link>

            <nav aria-label="Primary">
              <ul className="flex flex-wrap items-center gap-1">
                <li>
                  <Link
                    to="/"
                    search={{}}
                    activeOptions={{ exact: true }}
                    className="nav-link"
                    activeProps={{ 'aria-current': 'page' }}
                  >
                    Playground
                  </Link>
                </li>
                <li>
                  <Link
                    to="/kits"
                    className="nav-link"
                    activeProps={{ 'aria-current': 'page' }}
                  >
                    Reusable Kits
                  </Link>
                </li>
                <li>
                  <Link
                    to="/sandbox"
                    className="nav-link"
                    activeProps={{ 'aria-current': 'page' }}
                  >
                    Sandbox
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          <Outlet />
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-600 sm:px-6">
            <p>
              PlayWithRio · TanStack Start Playground Manager · Three.js · Canvas 2D ·
              Reusable Kits
            </p>
            <div className="flex items-center gap-4 font-mono">
              <a
                href="/api/health"
                className="underline decoration-slate-300 underline-offset-4 hover:text-slate-900"
              >
                /api/health
              </a>
              <span>Bun dev → Netlify prod</span>
            </div>
          </div>
        </footer>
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
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-rose-700">
            Playground Error
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">
            Something went wrong while rendering this route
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
              Return to Playground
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
      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-teal-700">
        404 · Not Found
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">
        Playground project or route not found
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Check the URL slug or return to the Playground Manager catalog.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          to="/"
          search={{ q: '', category: 'all', engine: 'all', sort: 'featured' }}
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          Browse Playground
        </Link>
        <Link
          to="/kits"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          View Reusable Kits
        </Link>
      </div>
    </section>
  )
}
