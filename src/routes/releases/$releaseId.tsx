import {
  Await,
  Link,
  createFileRoute,
  defer,
  notFound,
  useRouter,
} from '@tanstack/react-router'
import { Suspense, useId, useState, type FormEvent } from 'react'
import { EnvBadge, SsrModeBadge, StatusBadge } from '~/components/StatusBadge'
import {
  RELEASE_STATUSES,
  addReleaseNoteInputSchema,
  type ReleaseStatus,
} from '~/lib/schemas'
import {
  addReleaseNoteFn,
  getReleaseAuditStreamFn,
  getReleaseDetailFn,
  updateReleaseStatusFn,
} from '~/server/releases.functions'

export const Route = createFileRoute('/releases/$releaseId')({
  ssr: true,
  loader: async ({ params }) => {
    const detail = await getReleaseDetailFn({
      data: { releaseId: params.releaseId },
    })

    if (!detail.release) {
      throw notFound()
    }

    return {
      release: detail.release,
      runtime: detail.runtime,
      // Stream slower compliance/audit verification checks after initial SSR flush
      auditStream: defer(
        getReleaseAuditStreamFn({ data: { releaseId: params.releaseId } }),
      ),
    }
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${loaderData.release.version} · ${loaderData.release.title} — PlayWithRio`
          : 'Release Detail — PlayWithRio',
      },
      {
        name: 'description',
        content: loaderData?.release.summary ?? 'Release detail and audit stream.',
      },
    ],
  }),
  component: ReleaseDetailPage,
})

function ReleaseDetailPage() {
  const { release, runtime, auditStream } = Route.useLoaderData()
  const router = useRouter()
  const noteHeadingId = useId()

  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [author, setAuthor] = useState('Rio')
  const [message, setMessage] = useState('')
  const [noteError, setNoteError] = useState<string | null>(null)
  const [noteStatus, setNoteStatus] = useState<string | null>(null)
  const [savingNote, setSavingNote] = useState(false)

  async function handleStatusChange(nextStatus: ReleaseStatus) {
    if (nextStatus === release.status) return
    setUpdatingStatus(true)
    try {
      await updateReleaseStatusFn({
        data: { releaseId: release.id, status: nextStatus },
      })
      await router.invalidate()
    } finally {
      setUpdatingStatus(false)
    }
  }

  async function handleAddNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNoteError(null)
    setNoteStatus(null)

    const parsed = addReleaseNoteInputSchema.safeParse({
      releaseId: release.id,
      author,
      message,
    })

    if (!parsed.success) {
      setNoteError(parsed.error.issues[0]?.message ?? 'Invalid note.')
      return
    }

    setSavingNote(true)
    try {
      await addReleaseNoteFn({ data: parsed.data })
      setMessage('')
      setNoteStatus('Deployment note saved on the server.')
      await router.invalidate()
    } catch (error) {
      setNoteError(
        error instanceof Error ? error.message : 'Unable to save note.',
      )
    } finally {
      setSavingNote(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/releases"
          search={{ q: '', status: 'all', env: 'all', sort: 'newest', page: 1 }}
          className="text-sm font-medium text-teal-700 hover:text-teal-900"
        >
          ← Back to Releases
        </Link>
        <div className="flex items-center gap-2">
          <SsrModeBadge mode="ssr: true" />
          <span className="font-mono text-xs text-slate-500">
            Dynamic head() + Streaming Audits
          </span>
        </div>
      </div>

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-semibold text-teal-700">
                {release.version}
              </span>
              <EnvBadge environment={release.environment} />
              <StatusBadge status={release.status} />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {release.title}
            </h1>
            <p className="max-w-2xl text-sm text-slate-600">{release.summary}</p>
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs">
            <div>
              <dt className="text-slate-500">p95 Latency</dt>
              <dd className="text-base font-semibold text-slate-900">
                {release.p95LatencyMs} ms
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Error Rate</dt>
              <dd className="text-base font-semibold text-slate-900">
                {release.errorRatePct.toFixed(2)}%
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Owner</dt>
              <dd className="text-slate-800">{release.owner}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Commit</dt>
              <dd className="text-slate-800">{release.commitSha}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 border-t border-slate-200 pt-5">
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Transition Release Status (POST Server Function)
            </legend>
            <div className="flex flex-wrap gap-2">
              {RELEASE_STATUSES.map((statusOption) => {
                const isActive = release.status === statusOption
                return (
                  <button
                    key={statusOption}
                    type="button"
                    disabled={updatingStatus || isActive}
                    onClick={() => handleStatusChange(statusOption)}
                    className={`min-h-10 rounded-lg border px-3.5 py-1.5 text-sm font-medium capitalize transition ${
                      isActive
                        ? 'border-teal-600 bg-teal-50 text-teal-900'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50'
                    }`}
                  >
                    {statusOption}
                  </button>
                )
              })}
            </div>
          </fieldset>
          <p className="mt-2 font-mono text-xs text-slate-500">
            Rendered by {runtime.runtime} · req {runtime.requestId}
          </p>
        </div>
      </article>

      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="audits-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7"
        >
          <h2 id="audits-heading" className="text-lg font-semibold text-slate-900">
            Streamed Verification Checks
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Resolved asynchronously via <code className="font-mono">defer()</code> +{' '}
            <code className="font-mono">&lt;Await&gt;</code> without blocking the
            initial HTML response.
          </p>

          <div className="mt-4">
            <Suspense
              fallback={
                <div
                  role="status"
                  aria-live="polite"
                  className="space-y-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600"
                >
                  <p>Streaming verification pipeline checks…</p>
                  <div className="h-12 animate-pulse rounded-lg bg-slate-200/70" />
                  <div className="h-12 animate-pulse rounded-lg bg-slate-200/70" />
                </div>
              }
            >
              <Await promise={auditStream}>
                {(audit) => (
                  <div className="space-y-3">
                    <ul className="space-y-2.5">
                      {audit.checks.map((check) => (
                        <li
                          key={check.id}
                          className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              <span
                                aria-hidden="true"
                                className={`mr-2 ${check.passed ? 'text-emerald-700' : 'text-rose-700'}`}
                              >
                                {check.passed ? '✓' : '✕'}
                              </span>
                              {check.label}
                            </span>
                            <span className="font-mono text-xs text-slate-500">
                              {check.category} · {check.durationMs}ms
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-600">
                            {check.detail}
                          </p>
                        </li>
                      ))}
                    </ul>
                    <p className="font-mono text-xs text-slate-500">
                      Completed at {audit.completedAt}
                    </p>
                  </div>
                )}
              </Await>
            </Suspense>
          </div>
        </section>

        <section
          aria-labelledby={noteHeadingId}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <h2 id={noteHeadingId} className="text-lg font-semibold text-slate-900">
            Deployment Notes
          </h2>

          <form
            method="POST"
            aria-labelledby={noteHeadingId}
            onSubmit={handleAddNote}
            noValidate
            className="space-y-3"
          >
            <div className="flex flex-col gap-1">
              <label
                htmlFor="note-author"
                className="text-sm font-medium text-slate-800"
              >
                Author <span aria-hidden="true">*</span>
              </label>
              <input
                id="note-author"
                name="author"
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="note-message"
                className="text-sm font-medium text-slate-800"
              >
                Note <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="note-message"
                name="message"
                rows={3}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value)
                  if (noteError) setNoteError(null)
                }}
                placeholder="Record canary observations or rollback criteria…"
                aria-invalid={Boolean(noteError)}
                aria-describedby={noteError ? 'note-error' : undefined}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
              {noteError && (
                <p id="note-error" className="text-xs text-rose-700">
                  {noteError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingNote}
              className="min-h-11 w-full rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {savingNote ? 'Saving note…' : 'Add deployment note'}
            </button>

            <div role="status" aria-live="polite" className="min-h-4 text-xs text-teal-800">
              {noteStatus}
            </div>
          </form>

          <ul className="divide-y divide-slate-100 border-t border-slate-200 pt-3">
            {release.notes.length === 0 ? (
              <li className="py-2 text-sm text-slate-500">
                No deployment notes recorded yet.
              </li>
            ) : (
              release.notes.map((note) => (
                <li key={note.id} className="py-3 first:pt-1 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">
                      {note.author}
                    </span>
                    <time dateTime={note.createdAt} className="font-mono">
                      {note.createdAt.slice(0, 16).replace('T', ' ')} UTC
                    </time>
                  </div>
                  <p className="mt-1 text-sm text-slate-700">{note.message}</p>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  )
}
