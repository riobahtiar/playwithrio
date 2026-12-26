import type { ReleaseEnvironment, ReleaseStatus } from '~/lib/schemas'

const STATUS_STYLES: Record<
  ReleaseStatus,
  { label: string; symbol: string; classes: string }
> = {
  production: {
    label: 'Production',
    symbol: '●',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  staging: {
    label: 'Staging',
    symbol: '◐',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  draft: {
    label: 'Draft',
    symbol: '○',
    classes: 'bg-slate-100 text-slate-700 border-slate-300',
  },
  'rolled-back': {
    label: 'Rolled back',
    symbol: '↺',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
  },
}

const ENV_STYLES: Record<ReleaseEnvironment, string> = {
  production: 'bg-teal-50 text-teal-800 border-teal-200',
  staging: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  preview: 'bg-slate-100 text-slate-700 border-slate-200',
}

export function StatusBadge({ status }: { status: ReleaseStatus }) {
  const style = STATUS_STYLES[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.classes}`}
    >
      <span aria-hidden="true">{style.symbol}</span>
      <span>{style.label}</span>
    </span>
  )
}

export function EnvBadge({ environment }: { environment: ReleaseEnvironment }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-mono uppercase tracking-wide ${ENV_STYLES[environment]}`}
    >
      {environment}
    </span>
  )
}

export function SsrModeBadge({
  mode,
}: {
  mode: 'ssr: true' | "ssr: 'data-only'" | 'ssr: false'
}) {
  const classes =
    mode === 'ssr: true'
      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
      : mode === "ssr: 'data-only'"
        ? 'bg-sky-50 text-sky-900 border-sky-200'
        : 'bg-violet-50 text-violet-900 border-violet-200'

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs font-medium ${classes}`}
    >
      {mode}
    </span>
  )
}
