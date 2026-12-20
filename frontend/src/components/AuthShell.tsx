import { Check, ShoppingBag } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

const HIGHLIGHTS = [
  'Autentikasi JWT dengan refresh token',
  'Keranjang persisten dan checkout aman',
  'Pembayaran Midtrans sandbox',
  'Dashboard admin untuk produk & kategori',
]

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="grid min-h-[calc(100vh-72px)] lg:grid-cols-[0.92fr_1.08fr]">
      <aside className="relative hidden overflow-hidden bg-moss-dark p-12 text-paper lg:flex lg:flex-col lg:justify-between">
        <div
          className="absolute -right-24 -top-24 size-80 rounded-full border border-paper/10"
          aria-hidden="true"
        />
        <div
          className="absolute -left-28 bottom-10 size-72 rounded-full bg-sun/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute right-16 top-1/3 size-24 rounded-full bg-sun/30 blur-2xl"
          aria-hidden="true"
        />

        <Link to="/" className="relative flex items-center gap-2.5" aria-label="Loka — ke beranda">
          <span className="grid size-10 place-items-center rounded-2xl bg-paper text-moss">
            <ShoppingBag className="size-5" aria-hidden="true" />
          </span>
          <span className="font-display text-2xl leading-none">Loka.</span>
        </Link>

        <div className="relative">
          <p className="max-w-md font-display text-4xl leading-tight">
            Belanja yang simpel, dibuat dengan rapi.
          </p>
          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((highlight) => (
              <li key={highlight} className="flex items-center gap-3 text-sm text-paper/75">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-sun text-moss-dark">
                  <Check className="size-3" aria-hidden="true" />
                </span>
                {highlight}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs leading-relaxed text-paper/45">
          Proyek portofolio — Spring Boot 3, React, PostgreSQL, dan Midtrans.
        </p>
      </aside>

      <section className="flex items-center justify-center px-4 py-14 sm:px-6 lg:px-10">
        <div className="w-full max-w-md">
          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 text-sm text-ink-soft">{footer}</div>
        </div>
      </section>
    </div>
  )
}
