import { ArrowLeft, CreditCard, RefreshCw, ShoppingBag } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { LoadingPanel } from '../components/StateViews'
import { useOrder, usePayOrder, usePaymentConfig } from '../hooks/useShop'
import { getErrorMessage } from '../lib/errors'
import { ORDER_STATUS, formatDate, formatRupiah } from '../lib/format'

export function OrderDetailPage() {
  const params = useParams<{ id: string }>()
  const id = Number(params.id)
  const paymentConfigQuery = usePaymentConfig()
  const paymentEnabled = paymentConfigQuery.data?.enabled === true
  const orderQuery = useOrder(id, paymentEnabled)
  const payOrder = usePayOrder()

  if (orderQuery.isPending) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <LoadingPanel label="Memuat pesanan…" />
      </div>
    )
  }

  if (orderQuery.isError) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-28 text-center">
        <p className="font-display text-4xl">Pesanan tidak ditemukan</p>
        <p className="mt-3 max-w-md text-sm text-ink-soft">
          {getErrorMessage(orderQuery.error)}
        </p>
        <Link
          to="/orders"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-moss px-6 py-3 text-sm font-semibold text-paper transition hover:bg-moss-dark"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali ke daftar pesanan
        </Link>
      </div>
    )
  }

  const order = orderQuery.data
  const status = ORDER_STATUS[order.status]
  const canPay = order.status === 'PENDING'

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Link
        to="/orders"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition hover:text-moss"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Daftar pesanan
      </Link>

      <div className="mt-8 flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-clay">
            Pesanan #{order.orderId}
          </p>
          <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
            Detail pesanan
          </h1>
          <p className="mt-3 text-sm text-ink-soft">{formatDate(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${status.className}`}>
            {status.label}
          </span>
          <button
            type="button"
            onClick={() => void orderQuery.refetch()}
            disabled={orderQuery.isFetching}
            className="grid size-9 place-items-center rounded-full border border-ink/15 bg-white/70 text-ink-soft transition hover:border-moss/40 hover:text-moss disabled:opacity-50"
            aria-label="Segarkan status pesanan"
          >
            <RefreshCw
              className={`size-4 ${orderQuery.isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div className="mt-10 overflow-hidden rounded-3xl border border-ink/10 bg-white/60">
        <div className="border-b border-ink/10 px-5 py-4 sm:px-6">
          <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-ink-soft">
            Item pesanan
          </h2>
        </div>
        <ul className="divide-y divide-ink/10">
          {order.items.map((item, index) => (
            <li key={`${item.productName}-${index}`} className="flex items-center gap-4 px-5 py-4 sm:px-6">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-moss/10 text-moss">
                <ShoppingBag className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{item.productName}</p>
                <p className="text-xs text-ink-soft">
                  {item.quantity} × {formatRupiah(item.priceAtPurchase)}
                </p>
              </div>
              <p className="text-sm font-bold">
                {formatRupiah(item.quantity * item.priceAtPurchase)}
              </p>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-ink/10 bg-paper/50 px-5 py-5 sm:px-6">
          <span className="text-sm font-semibold text-ink-soft">Total</span>
          <span className="font-display text-3xl">{formatRupiah(order.totalAmount)}</span>
        </div>
      </div>

      <div className="mt-8 rounded-3xl border border-ink/10 bg-moss-dark p-6 text-paper sm:p-8">
        {canPay ? (
          paymentConfigQuery.isPending ? (
            <div>
              <h2 className="font-display text-2xl">Mengecek pembayaran…</h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-paper/70">
                Sebentar, kami mengecek apakah pembayaran sandbox sudah siap.
              </p>
            </div>
          ) : paymentConfigQuery.isError ? (
            <div>
              <h2 className="font-display text-2xl">Pembayaran belum tersedia</h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-paper/70">
                Konfigurasi pembayaran tidak bisa dimuat saat ini. Pesanan tetap
                tersimpan dan bisa dibayar nanti.
              </p>
            </div>
          ) : paymentEnabled ? (
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-lg">
                <h2 className="font-display text-2xl">Lanjutkan pembayaran</h2>
                <p className="mt-2 text-sm leading-relaxed text-paper/70">
                  Kamu akan diarahkan ke halaman Midtrans Snap sandbox. Setelah
                  pembayaran berhasil, status pesanan diperbarui lewat webhook.
                </p>
              </div>
              <button
                type="button"
                onClick={() => payOrder.mutate(order.orderId)}
                disabled={payOrder.isPending}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-paper px-6 py-3.5 text-sm font-semibold text-ink transition hover:bg-sun disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CreditCard className="size-4" aria-hidden="true" />
                {payOrder.isPending ? 'Membuat transaksi…' : 'Bayar dengan Midtrans'}
              </button>
            </div>
          ) : (
            <div>
              <h2 className="font-display text-2xl">Pembayaran belum diaktifkan</h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-paper/70">
                Pemilik toko belum memasang key Midtrans sandbox. Alur katalog,
                keranjang, dan checkout tetap bisa dicoba; pesanan ini menunggu
                pembayaran.
              </p>
            </div>
          )
        ) : order.status === 'PAID' ? (
          <div>
            <h2 className="font-display text-2xl">Pembayaran berhasil</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-paper/70">
              Pesanan ini sudah ditandai PAID oleh webhook Midtrans. Terima kasih
              sudah mencoba alur demonya.
            </p>
          </div>
        ) : (
          <div>
            <h2 className="font-display text-2xl">Pesanan tidak aktif</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-paper/70">
              Status pesanan ini {status.label.toLowerCase()}. Buat pesanan baru dari
              keranjang untuk mencoba pembayaran lagi.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-paper/25 px-5 py-3 text-sm font-semibold transition hover:bg-paper/10"
            >
              Kembali ke katalog
            </Link>
          </div>
        )}
      </div>

      <p className="mt-5 text-xs leading-relaxed text-ink-soft">
        {paymentEnabled
          ? 'Status pembayaran bisa butuh beberapa detik untuk masuk. Halaman ini menyegarkan otomatis selama status masih menunggu pembayaran.'
          : 'Pembayaran sandbox belum diaktifkan, jadi status pesanan ini belum bisa diperbarui otomatis.'}
      </p>
    </div>
  )
}
