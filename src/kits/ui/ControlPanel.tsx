import { useId, type ReactNode } from 'react'

/**
 * Clean control group inside the floating playground controls drawer.
 */
export function ControlSection({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="space-y-2.5 border-b border-slate-200/80 pb-4 last:border-0 last:pb-0">
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
          {title}
        </h3>
        {description && (
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        )}
      </div>
      <div className="space-y-2.5">{children}</div>
    </section>
  )
}

/**
 * Accessible range slider control with live numeric readout.
 */
export function RangeControl({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
}) {
  const id = useId()
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-xs">
        <label htmlFor={id} className="font-medium text-slate-800">
          {label}
        </label>
        <span className="font-mono text-slate-900">
          {value}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer accent-teal-700"
      />
    </div>
  )
}

/**
 * Accessible segmented choice group rendered as native radio inputs inside a `<fieldset>`.
 */
export function SegmentedControl<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string
  options: ReadonlyArray<{ value: T; label: string }>
  value: T
  onChange: (value: T) => void
}) {
  const name = useId()
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-xs font-medium text-slate-800">{legend}</legend>
      <div className="grid grid-cols-2 gap-1.5">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="flex min-h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300/90 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition has-[:checked]:border-teal-700 has-[:checked]:bg-teal-50 has-[:checked]:text-teal-900"
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/**
 * Accessible checkbox toggle switch for boolean scene parameters.
 */
export function ToggleControl({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-3">
      <label
        htmlFor={id}
        className="cursor-pointer text-xs font-medium text-slate-800"
      >
        {label}
      </label>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 cursor-pointer rounded accent-teal-700"
      />
    </div>
  )
}
