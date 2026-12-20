import clsx from 'clsx'
import { AlertTriangle, Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={clsx('animate-spin', className)} aria-hidden="true" />
}

export function LoadingPanel({ label = 'Memuat…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-ink/10 bg-white/60 px-6 py-20 text-ink-soft">
      <Spinner className="size-7 text-moss" />
      <p className="text-sm">{label}</p>
    </div>
  )
}

export function ErrorPanel({
  message,
  onRetry,
}: {
  message: string
  onRetry?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-red-900/10 bg-red-50/60 px-6 py-16 text-center">
      <AlertTriangle className="size-8 text-clay" aria-hidden="true" />
      <div className="max-w-md">
        <p className="font-semibold text-ink">Yah, ada yang error.</p>
        <p className="mt-1 text-sm text-ink-soft">{message}</p>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full border border-ink/15 bg-white px-5 py-2 text-sm font-semibold transition hover:border-moss/40 hover:text-moss"
        >
          Coba lagi
        </button>
      ) : null}
    </div>
  )
}

export function EmptyPanel({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-ink/15 bg-white/40 px-6 py-16 text-center">
      {icon ? <div className="text-moss/50">{icon}</div> : null}
      <div className="max-w-md">
        <p className="font-display text-2xl">{title}</p>
        {description ? <p className="mt-2 text-sm text-ink-soft">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}
