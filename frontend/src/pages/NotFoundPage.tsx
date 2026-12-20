import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-28 text-center">
      <Compass className="size-12 text-moss/60" aria-hidden="true" />
      <p className="mt-6 font-display text-6xl">404</p>
      <h1 className="mt-3 font-display text-3xl">Halaman tidak ditemukan</h1>
      <p className="mt-3 max-w-md text-sm text-ink-soft">
        Mungkin tautannya salah, atau halamannya sudah dipindahkan.
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-moss px-6 py-3 text-sm font-semibold text-paper transition hover:bg-moss-dark"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Kembali ke katalog
      </Link>
    </div>
  )
}
