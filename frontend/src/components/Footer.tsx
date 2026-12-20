import { ArrowUpRight, Code2, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BRAND, TECH_STACK } from '../lib/constants'

const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="mt-24 bg-moss-dark text-paper">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr] lg:px-8">
        <div>
          <Link to="/" className="flex items-center gap-2.5" aria-label="Loka — ke beranda">
            <span className="grid size-10 place-items-center rounded-2xl bg-paper text-moss">
              <ShoppingBag className="size-5" aria-hidden="true" />
            </span>
            <span className="font-display text-2xl leading-none">Loka.</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/70">
            Toko demo portofolio. Katalog, keranjang, checkout, dan pembayaran
            sandbox berjalan penuh di atas REST API Spring Boot.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {TECH_STACK.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-paper/15 px-3 py-1 text-[11px] font-medium text-paper/70"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-sun">Jelajahi</h2>
          <ul className="mt-5 space-y-3 text-sm text-paper/75">
            <li>
              <Link to="/" className="transition hover:text-paper">
                Katalog
              </Link>
            </li>
            <li>
              <Link to="/register" className="transition hover:text-paper">
                Buat akun
              </Link>
            </li>
            <li>
              <Link to="/login" className="transition hover:text-paper">
                Masuk
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-sun">Proyek</h2>
          <ul className="mt-5 space-y-3 text-sm text-paper/75">
            <li>
              <a
                href={BRAND.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-paper"
              >
                <Code2 className="size-4" aria-hidden="true" />
                Source di GitHub
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={BRAND.portfolio}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-paper"
              >
                Portofolio
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </li>
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-paper/50">
            Pembayaran memakai Midtrans sandbox. Tidak ada uang sungguhan yang
            diproses.
          </p>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-paper/45 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {YEAR} Loka — proyek portofolio.</p>
          <p>Dibuat dengan Spring Boot, React, PostgreSQL, dan Midtrans.</p>
        </div>
      </div>
    </footer>
  )
}
