import { ArrowRight, PackageOpen, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyPanel, ErrorPanel, LoadingPanel, Spinner } from '../components/StateViews'
import { useOrders } from '../hooks/useShop'
import { getErrorMessage } from '../lib/errors'
import { ORDER_STATUS, formatDate, formatRupiah } from '../lib/format'

export function OrdersPage() {
  const ordersQuery = useOrders()

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-clay">Riwayat</p>
          <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
            Pesanan saya
          </h1>
          <p className="mt-3 text-sm text-ink-soft">
            Semua pesanan yang dibuat dari akun ini.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void ordersQuery.refetch()}
          disabled={ordersQuery.isFetching}
          className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/70 px-4 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-moss/40 hover:text-moss disabled:opacity-50"
        >
          {ordersQuery.isFetching ? (
            <Spinner className="size-4" />
          ) : (
            <RefreshCw className="size-4" aria-hidden="true" />
          )}
          Segarkan
        </button>
      </div>

      <div className="mt-10">
        {ordersQuery.isPending ? (
          <LoadingPanel label="Memuat pesanan…" />
        ) : ordersQuery.isError ? (
          <ErrorPanel
            message={getErrorMessage(ordersQuery.error)}
            onRetry={() => void ordersQuery.refetch()}
          />
        ) : ordersQuery.data.length === 0 ? (
          <EmptyPanel
            icon={<PackageOpen className="size-10" aria-hidden="true" />}
            title="Belum ada pesanan"
            description="Setelah checkout, pesanan dan status pembayarannya bakal muncul di sini."
            action={
              <Link
                to="/"
                className="rounded-full bg-moss px-6 py-3 text-sm font-semibold text-paper transition hover:bg-moss-dark"
              >
                Mulai belanja
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {[...ordersQuery.data]
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map((order) => {
                const status = ORDER_STATUS[order.status]
                return (
                  <Link
                    key={order.orderId}
                    to={`/orders/${order.orderId}`}
                    className="group block rounded-3xl border border-ink/10 bg-white/60 p-5 transition hover:-translate-y-0.5 hover:border-moss/30 hover:shadow-[0_24px_50px_-34px_rgba(18,33,26,0.6)] sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">
                          Pesanan #{order.orderId}
                        </p>
                        <p className="mt-2 font-display text-2xl">
                          {formatRupiah(order.totalAmount)}
                        </p>
                        <p className="mt-1 text-xs text-ink-soft">
                          {formatDate(order.createdAt)} ·{' '}
                          {order.items.reduce((total, item) => total + item.quantity, 0)} item
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${status.className}`}
                        >
                          {status.label}
                        </span>
                        <ArrowRight
                          className="size-4 text-ink-soft transition group-hover:translate-x-1 group-hover:text-moss"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                    <p className="mt-4 truncate text-sm text-ink-soft">
                      {order.items
                        .map((item) => `${item.productName} ×${item.quantity}`)
                        .join(', ')}
                    </p>
                  </Link>
                )
              })}
          </div>
        )}
      </div>
    </div>
  )
}
