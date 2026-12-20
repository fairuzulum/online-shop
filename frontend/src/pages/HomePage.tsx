import clsx from 'clsx'
import {
  ArrowRight,
  CreditCard,
  LayoutDashboard,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { ProductImage } from '../components/ProductImage'
import { EmptyPanel, ErrorPanel, LoadingPanel } from '../components/StateViews'
import { useAuth } from '../context/AuthContext'
import { useCategories, useProducts } from '../hooks/useShop'
import { DEMO_ACCOUNT, TECH_STACK } from '../lib/constants'
import { getErrorMessage } from '../lib/errors'

const FEATURES = [
  {
    icon: ShoppingBag,
    title: 'Katalog hidup',
    description: 'Cari, filter kategori, dan lihat stok yang diambil langsung dari API.',
  },
  {
    icon: ShoppingCart,
    title: 'Keranjang & checkout',
    description: 'JWT auth, keranjang persisten, dan checkout dengan optimistic locking.',
  },
  {
    icon: CreditCard,
    title: 'Pembayaran sandbox',
    description: 'Snap Midtrans sandbox, webhook SHA-512, plus simulasi pembayaran untuk demo.',
  },
  {
    icon: LayoutDashboard,
    title: 'Admin dashboard',
    description: 'Kelola produk dan kategori lewat UI, bukan sekadar Postman.',
  },
]

export function HomePage() {
  const productsQuery = useProducts()
  const categoriesQuery = useCategories()
  const { isAdmin } = useAuth()
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<number | 'all'>('all')

  const products = productsQuery.data ?? []
  const categories = categoriesQuery.data ?? []

  const activeCategoryName =
    categories.find((category) => category.id === activeCategory)?.name ?? null
  const needle = query.trim().toLowerCase()
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      activeCategoryName === null || product.categoryName === activeCategoryName
    const haystack = `${product.name} ${product.description ?? ''} ${product.categoryName ?? ''}`.toLowerCase()
    return matchesCategory && (needle === '' || haystack.includes(needle))
  })

  const heroProducts = products.slice(0, 2)

  return (
    <>
      <section className="hero-glow relative overflow-hidden border-b border-ink/10">
        <div className="paper-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div>
            <p className="reveal inline-flex items-center gap-2 rounded-full border border-moss/20 bg-white/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-moss backdrop-blur">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Toko demo portofolio
            </p>
            <h1 className="reveal mt-7 font-display text-5xl leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-[5.4rem]" style={{ animationDelay: '70ms' }}>
              Barang bagus,
              <span className="block italic text-moss">tanpa ribet.</span>
            </h1>
            <p className="reveal mt-7 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg" style={{ animationDelay: '140ms' }}>
              Loka adalah toko demo yang menampilkan alur belanja lengkap: katalog,
              keranjang, checkout, pembayaran sandbox, sampai dashboard admin. Semua
              terhubung ke REST API Spring Boot.
            </p>
            <div className="reveal mt-9 flex flex-wrap items-center gap-3" style={{ animationDelay: '210ms' }}>
              <a
                href="#katalog"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-paper transition hover:-translate-y-0.5 hover:bg-moss"
              >
                <ShoppingBag className="size-4" aria-hidden="true" />
                Lihat katalog
              </a>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/70 px-6 py-3.5 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-moss/40 hover:text-moss"
              >
                Coba demo
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="reveal mt-10 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-soft" style={{ animationDelay: '260ms' }}>
              {TECH_STACK.slice(0, 4).map((tech) => (
                <span key={tech} className="inline-flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-sun" aria-hidden="true" />
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="reveal relative" style={{ animationDelay: '160ms' }}>
            <div className="absolute -inset-8 rounded-[3rem] bg-sun/25 blur-3xl" aria-hidden="true" />
            <div className="relative grid grid-cols-2 gap-4 sm:gap-5">
              {heroProducts.length > 0 ? (
                <>
                  <div className="mt-10 overflow-hidden rounded-[2rem] border border-white/60 bg-paper-dark shadow-[0_30px_60px_-30px_rgba(18,33,26,0.5)]">
                    <div className="aspect-[3/4]">
                      <ProductImage
                        src={heroProducts[0].imageUrl}
                        alt={heroProducts[0].name}
                        className="size-full"
                      />
                    </div>
                  </div>
                  <div className="overflow-hidden rounded-[2rem] border border-white/60 bg-paper-dark shadow-[0_30px_60px_-30px_rgba(18,33,26,0.5)]">
                    <div className="aspect-[3/4]">
                      <ProductImage
                        src={heroProducts[1]?.imageUrl ?? null}
                        alt={heroProducts[1]?.name ?? 'Produk unggulan'}
                        className="size-full"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="mt-10 aspect-[3/4] rounded-[2rem] border border-white/60 bg-white/60 backdrop-blur" />
                  <div className="aspect-[3/4] rounded-[2rem] border border-white/60 bg-moss/10 backdrop-blur" />
                </>
              )}
            </div>
            <div className="absolute -bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/70 bg-white/85 px-4 py-3 shadow-[0_24px_50px_-28px_rgba(18,33,26,0.7)] backdrop-blur md:left-auto md:right-0 md:translate-x-0">
              <span className="grid size-9 place-items-center rounded-xl bg-moss text-paper">
                <CreditCard className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">Pembayaran sandbox</p>
                <p className="text-[11px] text-ink-soft">Midtrans Snap redirect</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-ink/10 bg-white/35">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <div key={feature.title} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-moss/10 text-moss">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-ink">{feature.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    {feature.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section id="katalog" className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-clay">
              Katalog
            </p>
            <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
              Pilihan hari ini
            </h2>
            <p className="mt-3 max-w-lg text-sm text-ink-soft">
              {products.length > 0
                ? `${products.length} produk dari ${categories.length} kategori. Data diambil langsung dari PostgreSQL lewat API.`
                : 'Katalog sedang disiapkan.'}
            </p>
          </div>
          <label className="relative block w-full md:max-w-sm">
            <span className="sr-only">Cari produk</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari produk…"
              className="w-full rounded-full border border-ink/15 bg-white/70 py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-ink-soft/60 focus:border-moss/50 focus:ring-4 focus:ring-moss/10"
            />
          </label>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={clsx(
              'rounded-full border px-4 py-2 text-sm font-semibold transition',
              activeCategory === 'all'
                ? 'border-moss bg-moss text-paper'
                : 'border-ink/10 bg-white/60 text-ink-soft hover:border-moss/30 hover:text-ink',
            )}
          >
            Semua
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(category.id)}
              className={clsx(
                'rounded-full border px-4 py-2 text-sm font-semibold transition',
                activeCategory === category.id
                  ? 'border-moss bg-moss text-paper'
                  : 'border-ink/10 bg-white/60 text-ink-soft hover:border-moss/30 hover:text-ink',
              )}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="mt-10">
          {productsQuery.isPending ? (
            <LoadingPanel label="Memuat katalog…" />
          ) : productsQuery.isError ? (
            <ErrorPanel
              message={getErrorMessage(productsQuery.error)}
              onRetry={() => void productsQuery.refetch()}
            />
          ) : filteredProducts.length === 0 ? (
            <EmptyPanel
              icon={<ShoppingBag className="size-10" aria-hidden="true" />}
              title={products.length === 0 ? 'Katalog masih kosong' : 'Produk tidak ketemu'}
              description={
                products.length === 0
                  ? isAdmin
                    ? 'Tambahkan produk pertamamu lewat dashboard admin.'
                    : 'Admin toko belum menambahkan produk. Coba lagi nanti.'
                  : 'Coba kata kunci lain atau pilih kategori "Semua".'
              }
              action={
                products.length === 0 && isAdmin ? (
                  <Link
                    to="/admin"
                    className="rounded-full bg-moss px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-moss-dark"
                  >
                    Buka dashboard admin
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
        <div className="paper-grid relative overflow-hidden rounded-[2.5rem] border border-ink/10 bg-moss px-6 py-12 text-paper sm:px-10 lg:px-14">
          <div className="absolute -right-10 -top-10 size-48 rounded-full bg-sun/25 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-sun">
                Coba alurnya
              </p>
              <h2 className="mt-4 font-display text-3xl leading-tight sm:text-4xl">
                Masuk dengan akun demo, lalu coba checkout.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-paper/75">
                Akun demo bersifat publik dan hanya punya role customer. Daftar akun
                sendiri juga bisa — password minimal 8 karakter dengan huruf besar,
                huruf kecil, angka, dan simbol. Setelah checkout, kamu bisa langsung
                klik &ldquo;Simulasikan pembayaran berhasil&rdquo; tanpa perlu masuk
                ke Midtrans.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
                <code className="rounded-xl border border-paper/15 bg-paper/10 px-4 py-2 font-mono text-paper">
                  {DEMO_ACCOUNT.email}
                </code>
                <code className="rounded-xl border border-paper/15 bg-paper/10 px-4 py-2 font-mono text-paper">
                  {DEMO_ACCOUNT.password}
                </code>
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-paper px-6 py-3.5 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:bg-sun"
              >
                Masuk sekarang
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-full border border-paper/25 px-6 py-3.5 text-sm font-semibold text-paper transition hover:bg-paper/10"
              >
                Buat akun baru
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
