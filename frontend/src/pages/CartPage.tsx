import { ArrowLeft, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { ProductImage } from '../components/ProductImage'
import { EmptyPanel, ErrorPanel, LoadingPanel, Spinner } from '../components/StateViews'
import {
  useCart,
  useCheckout,
  useProducts,
  useRemoveCartItem,
  useUpdateCartItem,
} from '../hooks/useShop'
import { getErrorMessage } from '../lib/errors'
import { formatRupiah } from '../lib/format'

export function CartPage() {
  const cartQuery = useCart(true)
  const productsQuery = useProducts()
  const updateItem = useUpdateCartItem()
  const removeItem = useRemoveCartItem()
  const checkout = useCheckout()
  const navigate = useNavigate()

  if (cartQuery.isPending) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <LoadingPanel label="Memuat keranjang…" />
      </div>
    )
  }

  if (cartQuery.isError) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorPanel
          message={getErrorMessage(cartQuery.error)}
          onRetry={() => void cartQuery.refetch()}
        />
      </div>
    )
  }

  const cart = cartQuery.data
  const productMap = new Map((productsQuery.data ?? []).map((product) => [product.id, product]))
  const totalItems = cart.items.reduce((total, item) => total + item.quantity, 0)
  const hasStockIssue = cart.items.some((item) => {
    const product = productMap.get(item.productId)
    return product !== undefined && item.quantity > product.stock
  })

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center gap-2 text-sm text-ink-soft">
          <Link to="/" className="inline-flex items-center gap-2 font-semibold hover:text-moss">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Lanjut belanja
          </Link>
        </div>
        <EmptyPanel
          icon={<ShoppingCart className="size-10" aria-hidden="true" />}
          title="Keranjang masih kosong"
          description="Yuk pilih beberapa barang dulu — katalognya sudah menunggu."
          action={
            <Link
              to="/"
              className="rounded-full bg-moss px-6 py-3 text-sm font-semibold text-paper transition hover:bg-moss-dark"
            >
              Buka katalog
            </Link>
          }
        />
      </div>
    )
  }

  const handleCheckout = () => {
    checkout.mutate(undefined, {
      onSuccess: (order) => {
        navigate(`/orders/${order.orderId}`)
      },
    })
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-col gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-clay">Keranjang</p>
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Siap checkout?</h1>
        <p className="text-sm text-ink-soft">
          {totalItems} item menunggu. Harga dan stok akan dicek ulang saat checkout.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="space-y-4" aria-label="Isi keranjang">
          {cart.items.map((item) => {
            const product = productMap.get(item.productId)
            const stock = product?.stock
            const overStock = stock !== undefined && item.quantity > stock
            const updating =
              updateItem.isPending && updateItem.variables?.cartItemId === item.cartItemId
            const removing =
              removeItem.isPending && removeItem.variables === item.cartItemId
            return (
              <article
                key={item.cartItemId}
                className={clsx(
                  'flex gap-4 rounded-3xl border bg-white/60 p-4 transition sm:gap-5 sm:p-5',
                  overStock ? 'border-red-900/25' : 'border-ink/10',
                )}
              >
                <Link
                  to={`/products/${item.productId}`}
                  className="block size-24 shrink-0 overflow-hidden rounded-2xl bg-paper-dark sm:size-28"
                >
                  <ProductImage
                    src={product?.imageUrl ?? null}
                    alt={item.productName}
                    className="size-full"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/products/${item.productId}`}
                        className="font-display text-xl leading-tight transition hover:text-moss"
                      >
                        {item.productName}
                      </Link>
                      <p className="mt-1 text-sm text-ink-soft">
                        {formatRupiah(item.price)} / item
                      </p>
                      {overStock ? (
                        <p className="mt-1 text-xs font-semibold text-red-800">
                          Stok tersisa {stock}. Kurangi jumlah untuk checkout.
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem.mutate(item.cartItemId)}
                      disabled={removing}
                      aria-label={`Hapus ${item.productName} dari keranjang`}
                      className="grid size-9 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-red-50 hover:text-red-800 disabled:opacity-40"
                    >
                      {removing ? (
                        <Spinner className="size-4" />
                      ) : (
                        <Trash2 className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                    <div className="flex items-center rounded-full border border-ink/15 bg-white p-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateItem.mutate({
                            cartItemId: item.cartItemId,
                            quantity: Math.max(1, item.quantity - 1),
                          })
                        }
                        disabled={item.quantity <= 1 || updating}
                        aria-label="Kurangi jumlah"
                        className="grid size-8 place-items-center rounded-full transition hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="size-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-9 text-center text-sm font-bold">
                        {updating ? <Spinner className="mx-auto size-3.5" /> : item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateItem.mutate({
                            cartItemId: item.cartItemId,
                            quantity: item.quantity + 1,
                          })
                        }
                        disabled={updating}
                        aria-label="Tambah jumlah"
                        className="grid size-8 place-items-center rounded-full transition hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-sm font-bold">{formatRupiah(item.subtotal)}</p>
                  </div>
                </div>
              </article>
            )
          })}
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-ink/10 bg-moss-dark p-6 text-paper">
            <h2 className="font-display text-2xl">Ringkasan pesanan</h2>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-paper/65">Jumlah item</dt>
                <dd className="font-semibold">{totalItems}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-paper/65">Subtotal</dt>
                <dd className="font-semibold">{formatRupiah(cart.totalPrice)}</dd>
              </div>
            </dl>
            <div className="mt-6 flex items-end justify-between border-t border-paper/15 pt-5">
              <span className="text-sm text-paper/65">Total</span>
              <span className="font-display text-3xl">{formatRupiah(cart.totalPrice)}</span>
            </div>

            {hasStockIssue ? (
              <p className="mt-5 rounded-2xl border border-red-300/30 bg-red-500/10 px-4 py-3 text-xs leading-relaxed text-red-100">
                Ada jumlah yang melebihi stok. Kurangi dulu sebelum checkout.
              </p>
            ) : null}

            <button
              type="button"
              onClick={handleCheckout}
              disabled={checkout.isPending || hasStockIssue}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-paper px-6 py-3.5 text-sm font-semibold text-ink transition hover:bg-sun disabled:cursor-not-allowed disabled:opacity-50"
            >
              {checkout.isPending ? <Spinner className="size-4" /> : null}
              {checkout.isPending ? 'Memproses checkout…' : 'Checkout sekarang'}
            </button>
            <p className="mt-4 text-[11px] leading-relaxed text-paper/50">
              Setelah checkout, kamu diarahkan ke detail pesanan untuk lanjut ke
              pembayaran Midtrans sandbox.
            </p>
          </div>

          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-2 px-2 text-sm font-semibold text-ink-soft transition hover:text-moss"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Tambah barang lain
          </Link>
        </aside>
      </div>
    </div>
  )
}
