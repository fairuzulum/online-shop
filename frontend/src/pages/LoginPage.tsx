import { Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/AuthShell'
import { Spinner } from '../components/StateViews'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { DEMO_ACCOUNT } from '../lib/constants'
import { getErrorMessage } from '../lib/errors'

function LoginFields({
  email,
  password,
  setEmail,
  setPassword,
}: {
  email: string
  password: string
  setEmail: (value: string) => void
  setPassword: (value: string) => void
}) {
  const [showPassword, setShowPassword] = useState(false)
  return (
    <>
      <label className="block">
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
        <span className="relative mt-2 block">
          <input
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            className="w-full rounded-2xl border border-ink/15 bg-white/70 px-4 py-3 pr-12 text-sm outline-none transition placeholder:text-ink-soft/50 focus:border-moss/50 focus:ring-4 focus:ring-moss/10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition hover:bg-ink/5"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </span>
      </label>
    </>
  )
}

export function LoginPage() {
  const { session, login } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (session) {
    return <Navigate to={from} replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const next = await login(email, password)
      push(`Selamat datang, ${next.email}`)
      navigate(from, { replace: true })
    } catch (caught) {
      setError(getErrorMessage(caught))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Selamat datang kembali"
      subtitle="Masuk untuk lanjut ke keranjang, pesanan, dan pembayaran."
      footer={
        <>
          Belum punya akun?{' '}
          <Link to="/register" className="font-semibold text-moss hover:underline">
            Daftar sekarang
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <LoginFields
          email={email}
          password={password}
          setEmail={setEmail}
          setPassword={setPassword}
        />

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
          {submitting ? 'Memproses…' : 'Masuk'}
        </button>
      </form>

      <div className="mt-7 rounded-2xl border border-dashed border-moss/25 bg-white/45 px-4 py-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-moss">
          Akun demo publik
        </p>
        <p className="mt-2 text-xs leading-relaxed text-ink-soft">
          Coba alur belanja tanpa mendaftar. Akun ini hanya punya role customer.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <code className="rounded-lg bg-ink/5 px-2.5 py-1.5 font-mono text-ink">
            {DEMO_ACCOUNT.email}
          </code>
          <code className="rounded-lg bg-ink/5 px-2.5 py-1.5 font-mono text-ink">
            {DEMO_ACCOUNT.password}
          </code>
          <button
            type="button"
            onClick={() => {
              setEmail(DEMO_ACCOUNT.email)
              setPassword(DEMO_ACCOUNT.password)
              setError(null)
            }}
            className="ml-auto rounded-full border border-moss/25 bg-white px-3 py-1.5 font-semibold text-moss transition hover:bg-moss hover:text-paper"
          >
            Isi otomatis
          </button>
        </div>
      </div>
    </AuthShell>
  )
}
