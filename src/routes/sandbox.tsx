import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useId, useState, type FormEvent } from 'react'
import { SsrModeBadge } from '~/kits/ui'
import { pingServerBoundaryFn } from '~/platform/server/playground.functions'
import { serverPingInputSchema } from '~/platform/types'

const STORAGE_KEY = 'playwithrio.sandbox.notes'

/**
 * Client-Only SPA Sandbox (`/sandbox`).
 *
 * Uses `ssr: false` for browser-local scratchpad notes (`window.localStorage`)
 * while proving that server-only `node:crypto` signing remains strictly behind
 * typed `createServerFn` RPC boundaries.
 */
export const Route = createFileRoute('/sandbox')({
  ssr: false,
  head: () => ({
    meta: [
      { title: 'Sandbox (Client-Only SPA) — PlayWithRio' },
      {
        name: 'description',
        content:
          'Local-first playground notes and explicit server-only boundary verification tester.',
      },
    ],
  }),
  component: SandboxPage,
})

function SandboxPage() {
  const pingHeadingId = useId()

  const [notes, setNotes] = useState<string>(() => {
    return (
      window.localStorage.getItem(STORAGE_KEY) ??
      'Next playground ideas:\n- Tropical courtyard villa (reuse modern-pavilion/exports)\n- Isometric WebGL puzzle prototype\n- Shader water ripples in ~/kits/three\n- Auth-gated community preset sharing via ~/platform/auth'
    )
  })
  const [savedNotice, setSavedNotice] = useState('Synced to localStorage')

  const [payload, setPayload] = useState('verify:server-only-boundary')
  const [pingError, setPingError] = useState<string | null>(null)
  const [pinging, setPinging] = useState(false)
  const [pingResult, setPingResult] = useState<Awaited<
    ReturnType<typeof pingServerBoundaryFn>
  > | null>(null)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, notes)
    setSavedNotice(`Saved locally at ${new Date().toLocaleTimeString()}`)
  }, [notes])

  async function handlePing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPingError(null)

    const parsed = serverPingInputSchema.safeParse({ message: payload })
    if (!parsed.success) {
      setPingError(parsed.error.issues[0]?.message ?? 'Invalid payload.')
      return
    }

    setPinging(true)
    try {
      const response = await pingServerBoundaryFn({ data: parsed.data })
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
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <SsrModeBadge mode="ssr: false" />
          <span className="font-mono text-xs text-slate-500">
            Client-Only SPA · localStorage + Typed Server RPC
          </span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Playground Sandbox &amp; Boundary Tester
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          This route skips SSR (<code className="font-mono">ssr: false</code>) so
          local browser storage initializes synchronously, while still invoking
          server-only signing via <code className="font-mono">pingServerBoundaryFn</code>.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sandbox-notes"
              className="text-base font-semibold text-slate-900"
            >
              Local Idea Scratchpad
            </label>
            <span className="font-mono text-xs text-slate-500">{savedNotice}</span>
          </div>
          <textarea
            id="sandbox-notes"
            name="notes"
            rows={10}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3.5 font-mono text-sm text-slate-900"
          />
        </section>

        <section
          aria-labelledby={pingHeadingId}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 id={pingHeadingId} className="text-base font-semibold text-slate-900">
            Server-Only Boundary Verification
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Invokes <code className="font-mono">pingServerBoundaryFn</code> (POST)
            backed by <code className="font-mono">createServerOnlyFn</code> in{' '}
            <code className="font-mono">src/platform/server/runtime.server.ts</code>.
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
                htmlFor="boundary-payload"
                className="text-sm font-medium text-slate-800"
              >
                Payload to sign on server <span aria-hidden="true">*</span>
              </label>
              <input
                id="boundary-payload"
                name="message"
                type="text"
                required
                value={payload}
                onChange={(e) => {
                  setPayload(e.target.value)
                  if (pingError) setPingError(null)
                }}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={Boolean(pingError)}
                aria-describedby={pingError ? 'boundary-error' : undefined}
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900"
              />
              {pingError && (
                <p id="boundary-error" className="text-xs text-rose-700">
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
