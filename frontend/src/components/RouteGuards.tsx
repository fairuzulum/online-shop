import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }
  return children
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-28 text-center">
        <ShieldAlert className="size-12 text-clay" aria-hidden="true" />
        <h1 className="mt-5 font-display text-4xl">Khusus admin</h1>
        <p className="mt-3 max-w-md text-sm text-ink-soft">
          Halaman ini hanya bisa dibuka dengan akun administrator toko.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-full bg-moss px-6 py-3 text-sm font-semibold text-paper transition hover:bg-moss-dark"
        >
          Kembali ke katalog
        </Link>
      </div>
    )
  }

  return children
}
