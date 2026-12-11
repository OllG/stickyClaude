import { Loader2 } from 'lucide-react'

export function Spinner({ className = 'size-5' }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden />
}

export function FullPageSpinner() {
  return (
    <div className="grid min-h-dvh place-items-center bg-board text-amber-100">
      <Spinner className="size-8" />
    </div>
  )
}
