import { ArrowLeft, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { ProductImage } from '../components/ProductImage'
import { LoadingPanel } from '../components/StateViews'
import { useAuth } from '../context/AuthContext'
import { useAddToCart, useProduct, useProducts } from '../hooks/useShop'
import { getErrorMessage } from '../lib/errors'
import { formatRupiah } from '../lib/format'

export function ProductDetailPage() {
  const params = useParams<{ id: string }>()
  const id = Number(params.id)
  const productQuery = useProduct(id)
  const productsQuery = useProducts()
  const { session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const addToCart = useAddToCart()
  const [quantity, setQuantity] = useState(1)

  if (productQuery.isPending) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <LoadingPanel label="Memuat produk…" />
      </div>
    )
  }

  if (productQuery.isError) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-28 text-center">
        <p className="font-display text-4xl">Produk tidak ditemukan</p>
        <p className="mt-3 max-w-md text-sm text-ink-soft">
          {getErrorMessage(productQuery.error)}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-moss px-6 py-3 text-sm font-semibold text-paper transition hover:bg-moss-dark"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali ke katalog
        </Link>
      </div>
    )
  }

  const product = productQuery.data
  const soldOut = product.stock <= 0
  const relatedProducts = (productsQuery.data ?? [])
    .filter(
      (item) =>
        item.id !== product.id &&
        item.categoryName !== null &&
        item.categoryName === product.categoryName,
    )
    .slice(0, 4)

  const handleAdd = () => {
    if (!session) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    addToCart.mutate({ productId: product.id, quantity })
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition hover:text-moss"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Kembali ke katalog
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="relative">
          <div className="absolute -inset-6 rounded-[3rem] bg-sun/15 blur-3xl" aria-hidden="true" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border border-white/60 bg-paper-dark shadow-[0_30px_70px_-40px_rgba(18,33,26,0.6)]">
            <ProductImage
              src={product.imageUrl}
              alt={product.name}
              className="size-full"
            />
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2">
            {product.categoryName ? (
              <span className="rounded-full border border-moss/20 bg-moss/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-moss">
                {product.categoryName}
              </span>
            ) : null}
            <span
              className={
                soldOut
                  ? 'rounded-full border border-red-900/15 bg-red-50 px-3 py-1 text-[11px] font-semibold text-red-900'
                  : 'rounded-full border border-emerald-900/15 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-900'
              }
            >
              {soldOut ? 'Stok habis' : `Stok ${product.stock}`}
            </span>
          </div>

          <h1 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            {product.name}
          </h1>
          <p className="mt-5 font-display text-3xl text-moss">
            {formatRupiah(product.price)}
          </p>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft">
            {product.description || 'Belum ada deskripsi untuk produk ini.'}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-full border border-ink/15 bg-white/70 p-1">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                disabled={soldOut || quantity <= 1}
                aria-label="Kurangi jumlah"
                className="grid size-10 place-items-center rounded-full transition hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <span className="w-10 text-center text-sm font-bold" aria-live="polite">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((value) => Math.min(Math.max(product.stock, 1), value + 1))
                }
                disabled={soldOut || quantity >= product.stock}
                aria-label="Tambah jumlah"
                className="grid size-10 place-items-center rounded-full transition hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={soldOut || addToCart.isPending}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-sm font-semibold text-paper transition hover:-translate-y-0.5 hover:bg-moss disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              {soldOut
                ? 'Stok habis'
                : addToCart.isPending
                  ? 'Menambahkan…'
                  : session
                    ? 'Tambah ke keranjang'
                    : 'Masuk untuk belanja'}
            </button>
          </div>

          <div className="mt-8 rounded-2xl border border-ink/10 bg-white/45 px-5 py-4 text-xs leading-relaxed text-ink-soft">
            Harga dan stok berasal dari API. Jumlah di keranjang diperiksa ulang saat
            checkout, jadi stok tidak bisa oversell.
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 ? (
        <section className="mt-20 border-t border-ink/10 pt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-clay">
                Lainnya di {product.categoryName}
              </p>
              <h2 className="mt-2 font-display text-3xl">Kamu mungkin suka</h2>
            </div>
            <Link to="/" className="text-sm font-semibold text-moss hover:underline">
              Lihat semua
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {relatedProducts.map((item, index) => (
              <ProductCard key={item.id} product={item} index={index} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
