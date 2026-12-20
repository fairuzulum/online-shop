import { Plus } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useAddToCart } from '../hooks/useShop'
import { formatRupiah } from '../lib/format'
import type { Product } from '../lib/types'
import { ProductImage } from './ProductImage'
import { Spinner } from './StateViews'

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const addToCart = useAddToCart()
  const soldOut = product.stock <= 0

  const handleQuickAdd = () => {
    if (!session) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    addToCart.mutate({ productId: product.id, quantity: 1 })
  }

  return (
    <article
      className="reveal group flex flex-col"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <Link
        to={`/products/${product.id}`}
        className="relative block overflow-hidden rounded-3xl bg-paper-dark"
        aria-label={`Lihat ${product.name}`}
      >
        <div className="aspect-[4/5]">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            className="size-full transition duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
        {product.categoryName ? (
          <span className="absolute left-3 top-3 rounded-full bg-paper/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-moss backdrop-blur">
            {product.categoryName}
          </span>
        ) : null}
        {soldOut ? (
          <span className="absolute right-3 top-3 rounded-full bg-ink px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-paper">
            Habis
          </span>
        ) : null}
      </Link>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            to={`/products/${product.id}`}
            className="font-display text-xl leading-tight text-ink transition group-hover:text-moss"
          >
            {product.name}
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-sm font-semibold text-ink">{formatRupiah(product.price)}</p>
            {product.stock > 0 && product.stock <= 5 ? (
              <p className="text-xs text-clay">Sisa {product.stock}</p>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={soldOut || addToCart.isPending}
          aria-label={`Tambah ${product.name} ke keranjang`}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/10 bg-white text-ink transition hover:-translate-y-0.5 hover:border-moss hover:bg-moss hover:text-paper disabled:cursor-not-allowed disabled:opacity-40"
        >
          {addToCart.isPending ? (
            <Spinner className="size-4" />
          ) : (
            <Plus className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>
    </article>
  )
}
