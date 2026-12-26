import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useId, useState, type FormEvent } from 'react'
import { SsrModeBadge } from '~/components/StatusBadge'
import { serverPingInputSchema } from '~/lib/schemas'
import { pingServerFn } from '~/server/releases.functions'

const STORAGE_KEY = 'playwithrio.workbench.scratchpad'

/**
 * `ssr: false`:
 * Skips server-side rendering and server loader execution for purely local
 * browser state (`localStorage`), while still calling typed server functions
 * over RPC when the user explicitly requests server-side signing.
 */
export const Route = createFileRoute('/workbench')({
  ssr: false,
  head: () => ({
    meta: [
      { title: 'Workbench (Client-Only SPA) — PlayWithRio' },
      {
        name: 'description',
        content:
          'Client-only SPA route using localStorage and on-demand typed server functions.',
      },
    ],
  }),
  component: WorkbenchPage,
})

function WorkbenchPage() {
  const pingHeadingId = useId()

  const [scratchpad, setScratchpad] = useState<string>(() => {
    return (
      window.localStorage.getItem(STORAGE_KEY) ??
      'Release checklist:\n- Verify full-document SSR on / and /releases\n- Confirm data-only SSR on /telemetry\n- Deploy to Netlify without changing app code'
    )
  })
  const [savedNotice, setSavedNotice] = useState<string>('Synced to localStorage')

  const [pingMessage, setPingMessage] = useState('deploy-check:netlify-runtime')
  const [pingError, setPingError] = useState<string | null>(null)
  const [pinging, setPinging] = useState(false)
  const [pingResult, setPingResult] = useState<Awaited<
    ReturnType<typeof pingServerFn>
  > | null>(null)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, scratchpad)
    setSavedNotice(`Saved locally at ${new Date().toLocaleTimeString()}`)
  }, [scratchpad])

  async function handlePing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPingError(null)

    const parsed = serverPingInputSchema.safeParse({ message: pingMessage })
    if (!parsed.success) {
      setPingError(parsed.error.issues[0]?.message ?? 'Invalid message.')
      return
    }

    setPinging(true)
    try {
      const response = await pingServerFn({ data: parsed.data })
      setPingResult(response)
    } catch (error) {
      setPingError(
        error instanceof Error ? error.message : 'Server ping failed.',
      )
    } finally {
      setPinging(false)
    }
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <div className="flex items-center gap-2">
          <SsrModeBadge mode="ssr: false" />
          <span className="font-mono text-xs text-slate-500">
            SPA route · localStorage + on-demand Server Functions
          </span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Local Release Workbench
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          This route runs strictly on the client (<code className="font-mono">ssr: false</code>)
          so it can read <code className="font-mono">window.localStorage</code>{' '}
          synchronously on initial render, while still invoking server-only crypto
          signing through a typed <code className="font-mono">createServerFn</code>{' '}
          boundary.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="workbench-notes"
              className="text-base font-semibold text-slate-900"
            >
              Local Scratchpad
            </label>
            <span className="font-mono text-xs text-slate-500">
              {savedNotice}
            </span>
          </div>
          <textarea
            id="workbench-notes"
            name="scratchpad"
            rows={10}
            value={scratchpad}
            onChange={(e) => setScratchpad(e.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3.5 font-mono text-sm text-slate-900"
          />
        </section>

        <section
          aria-labelledby={pingHeadingId}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 id={pingHeadingId} className="text-base font-semibold text-slate-900">
            Server-Only Boundary Tester
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Calls <code className="font-mono">pingServerFn</code>, which delegates to{' '}
            <code className="font-mono">signServerPayload()</code> wrapped in{' '}
            <code className="font-mono">createServerOnlyFn</code> using{' '}
            <code className="font-mono">node:crypto</code>.
          </p>

          <form
            method="POST"
            aria-labelledby={pingHeadingId}
            onSubmit={handlePing}
            noValidate
            className="mt-4 space-y-3"
          >
            <div className="flex flex-col gap-1">
              <label
                htmlFor="ping-payload"
                className="text-sm font-medium text-slate-800"
              >
                Payload to sign on server <span aria-hidden="true">*</span>
              </label>
              <input
                id="ping-payload"
                name="message"
                type="text"
                required
                value={pingMessage}
                onChange={(e) => {
                  setPingMessage(e.target.value)
                  if (pingError) setPingError(null)
                }}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={Boolean(pingError)}
                aria-describedby={pingError ? 'ping-error' : undefined}
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900"
              />
              {pingError && (
                <p id="ping-error" className="text-xs text-rose-700">
                  {pingError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={pinging}
              className="min-h-11 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {pinging ? 'Signing on server…' : 'Sign payload via Server Function'}
            </button>
          </form>

          {pingResult && (
            <div
              role="status"
              aria-live="polite"
              className="mt-5 rounded-xl border border-teal-200 bg-teal-50/60 p-4 font-mono text-xs text-slate-800"
            >
              <p className="font-semibold text-teal-900">Server Response</p>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(pingResult, null, 2)}
              </pre>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
