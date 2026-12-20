import { LogOut, Menu, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../hooks/useShop'
import clsx from 'clsx'

function navClass({ isActive }: { isActive: boolean }) {
  return clsx(
    'rounded-full px-4 py-2 text-sm font-semibold transition',
    isActive ? 'bg-moss text-paper' : 'text-ink-soft hover:bg-ink/5 hover:text-ink',
  )
}

export function Header() {
  const { session, isAdmin, logout } = useAuth()
  const { data: cart } = useCart(Boolean(session))
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const count = cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    // Full reload supaya route guard di halaman terproteksi tidak sempat
    // me-redirect ke /login lebih dulu.
    window.location.assign('/')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Loka — ke beranda">
          <span className="grid size-10 place-items-center rounded-2xl bg-moss text-paper shadow-[0_10px_20px_-12px_rgba(31,87,63,0.9)]">
            <ShoppingBag className="size-5" aria-hidden="true" />
          </span>
          <span className="font-display text-2xl leading-none tracking-tight">Loka.</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          <NavLink to="/" end className={navClass}>
            Katalog
          </NavLink>
          {session ? (
            <NavLink to="/orders" className={navClass}>
              Pesanan
            </NavLink>
          ) : null}
          {isAdmin ? (
            <NavLink to="/admin" className={navClass}>
              Admin
            </NavLink>
          ) : null}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            to={session ? '/cart' : '/login'}
            state={!session ? { from: '/cart' } : undefined}
            className="relative grid size-10 place-items-center rounded-full border border-ink/10 bg-white/70 transition hover:border-moss/40 hover:text-moss"
            aria-label="Keranjang belanja"
          >
            <ShoppingBag className="size-[18px]" aria-hidden="true" />
            {count > 0 ? (
              <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-sun px-1 text-[11px] font-bold text-ink">
                {count > 99 ? '99+' : count}
              </span>
            ) : null}
          </Link>

          {session ? (
            <>
              <div className="hidden items-center gap-2 lg:flex">
                <span
                  className="max-w-40 truncate rounded-full border border-ink/10 bg-white/70 px-3 py-1.5 text-xs font-medium text-ink-soft"
                  title={session.email}
                >
                  {session.email}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="grid size-10 place-items-center rounded-full border border-ink/10 bg-white/70 transition hover:border-clay/40 hover:text-clay"
                  aria-label="Keluar"
                  title="Keluar"
                >
                  <LogOut className="size-[18px]" aria-hidden="true" />
                </button>
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-ink-soft transition hover:text-ink"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition hover:bg-moss"
              >
                Daftar
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            className="grid size-10 place-items-center rounded-full border border-ink/10 bg-white/70 md:hidden"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-ink/10 bg-paper px-4 py-4 shadow-lg md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navigasi mobile">
            <NavLink to="/" end className={navClass}>
              Katalog
            </NavLink>
            {session ? (
              <>
                <NavLink to="/orders" className={navClass}>
                  Pesanan
                </NavLink>
                <NavLink to="/cart" className={navClass}>
                  Keranjang
                </NavLink>
              </>
            ) : null}
            {isAdmin ? (
              <NavLink to="/admin" className={navClass}>
                Admin
              </NavLink>
            ) : null}
          </nav>
          <div className="mt-4 border-t border-ink/10 pt-4">
            {session ? (
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-sm text-ink-soft">{session.email}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full border border-ink/15 bg-white px-4 py-2 text-sm font-semibold transition hover:border-clay/40 hover:text-clay"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  className="flex-1 rounded-full border border-ink/15 bg-white px-4 py-2.5 text-center text-sm font-semibold"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="flex-1 rounded-full bg-ink px-4 py-2.5 text-center text-sm font-semibold text-paper"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}
