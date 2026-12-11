import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { Spinner } from './Spinner'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-stone-900 text-amber-50 shadow-sm hover:bg-stone-800 focus-visible:outline-stone-900 disabled:opacity-40',
  secondary:
    'bg-white text-stone-800 ring-1 ring-stone-300 hover:bg-stone-50 focus-visible:outline-stone-500 disabled:text-stone-400',
  ghost: 'text-stone-700 hover:bg-stone-900/5 focus-visible:outline-stone-500',
  danger: 'bg-rose-600 text-white hover:bg-rose-500 focus-visible:outline-rose-600 disabled:opacity-50',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  loading?: boolean
  icon?: ReactNode
}

export function Button({ variant = 'primary', loading, icon, children, className = '', disabled, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition enabled:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
    >
      {loading ? <Spinner className="size-4" /> : icon}
      {children}
    </button>
  )
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: ReactNode
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field({ label, error, hint, id, ...rest }, ref) {
  const inputId = id ?? rest.name
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <label htmlFor={inputId} className="text-sm font-medium text-stone-700">
          {label}
        </label>
        {hint}
      </div>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={!!error}
        {...rest}
        className={`block w-full rounded-xl border-0 bg-white px-3.5 py-2.5 text-stone-900 shadow-sm ring-1 transition outline-none ring-inset placeholder:text-stone-400 focus:ring-2 focus:ring-inset sm:text-sm ${
          error ? 'ring-rose-400 focus:ring-rose-500' : 'ring-stone-300 focus:ring-amber-500'
        }`}
      />
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  )
})

export function Alert({ kind, children }: { kind: 'error' | 'success'; children: ReactNode }) {
  const styles =
    kind === 'error' ? 'bg-rose-50 text-rose-800 ring-rose-200' : 'bg-emerald-50 text-emerald-800 ring-emerald-200'
  const Icon = kind === 'error' ? AlertCircle : CheckCircle2
  return (
    <div role="alert" className={`flex gap-3 rounded-lg p-3.5 text-sm ring-1 ring-inset ${styles}`}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="space-y-1">{children}</div>
    </div>
  )
}
