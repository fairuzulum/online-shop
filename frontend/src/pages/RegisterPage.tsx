import { Check, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/AuthShell'
import { Spinner } from '../components/StateViews'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getErrorMessage } from '../lib/errors'

function passwordRules(password: string) {
  return [
    { label: 'Minimal 8 karakter', ok: password.length >= 8 },
    { label: 'Huruf kecil', ok: /[a-z]/.test(password) },
    { label: 'Huruf besar', ok: /[A-Z]/.test(password) },
    { label: 'Ada angka', ok: /\d/.test(password) },
    { label: 'Ada simbol', ok: /[^A-Za-z0-9]/.test(password) },
  ]
}

export function RegisterPage() {
  const { session, register } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const rules = passwordRules(password)

  if (session) {
    return <Navigate to={from} replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    if (name.trim().length < 2) {
      setError('Nama minimal 2 karakter.')
      return
    }
    if (!rules.every((rule) => rule.ok)) {
      setError('Password belum memenuhi semua aturan.')
      return
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak sama.')
      return
    }
    setSubmitting(true)
    try {
      const next = await register(name.trim(), email.trim(), password)
      push(`Akun berhasil dibuat. Selamat datang, ${next.email}`)
      navigate(from, { replace: true })
    } catch (caught) {
      setError(getErrorMessage(caught))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Buat akun baru"
      subtitle="Satu akun untuk keranjang, riwayat pesanan, dan pembayaran."
      footer={
        <>
          Sudah punya akun?{' '}
          <Link to="/login" className="font-semibold text-moss hover:underline">
            Masuk di sini
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <label className="block">
          <span className="text-sm font-semibold">Nama</span>
          <input
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nama lengkap"
            className="mt-2 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 py-3 text-sm outline-none transition placeholder:text-ink-soft/50 focus:border-moss/50 focus:ring-4 focus:ring-moss/10"
          />
        </label>
        <label className="mt-5 block">
          <span className="text-sm font-semibold">Email</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@email.com"
            className="mt-2 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 py-3 text-sm outline-none transition placeholder:text-ink-soft/50 focus:border-moss/50 focus:ring-4 focus:ring-moss/10"
          />
        </label>
        <label className="mt-5 block">
          <span className="text-sm font-semibold">Password</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Buat password yang kuat"
            className="mt-2 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 py-3 text-sm outline-none transition placeholder:text-ink-soft/50 focus:border-moss/50 focus:ring-4 focus:ring-moss/10"
          />
        </label>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
          {rules.map((rule) => (
            <span
              key={rule.label}
              className={
                rule.ok
                  ? 'inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800'
                  : 'inline-flex items-center gap-1.5 text-xs text-ink-soft/70'
              }
            >
              {rule.ok ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : (
                <X className="size-3.5" aria-hidden="true" />
              )}
              {rule.label}
            </span>
          ))}
        </div>

        <label className="mt-5 block">
          <span className="text-sm font-semibold">Ulangi password</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Ketik ulang password"
            className="mt-2 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 py-3 text-sm outline-none transition placeholder:text-ink-soft/50 focus:border-moss/50 focus:ring-4 focus:ring-moss/10"
          />
        </label>

        {error ? (
          <p
            role="alert"
            className="mt-5 rounded-2xl border border-red-900/15 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-paper transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? <Spinner className="size-4" /> : null}
          {submitting ? 'Membuat akun…' : 'Daftar'}
        </button>
      </form>
    </AuthShell>
  )
}
