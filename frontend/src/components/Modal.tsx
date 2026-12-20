import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-ink/45 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="h-full w-full max-w-xl overflow-y-auto bg-paper p-5 shadow-2xl sm:p-8"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-3xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="grid size-10 place-items-center rounded-full border border-ink/15 bg-white/70 transition hover:border-clay/40 hover:text-clay"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-7">{children}</div>
      </div>
    </div>
  )
}
