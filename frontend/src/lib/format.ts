import type { OrderStatus } from './types'

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export function formatRupiah(value: number | string): string {
  return rupiah.format(Number(value))
}

export function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export const ORDER_STATUS: Record<OrderStatus, { label: string; className: string }> = {
  PENDING: {
    label: 'Menunggu pembayaran',
    className: 'border-sun/50 bg-sun/20 text-amber-900',
  },
  PAID: {
    label: 'Sudah dibayar',
    className: 'border-emerald-700/20 bg-emerald-700/10 text-emerald-900',
  },
  FAILED: {
    label: 'Gagal',
    className: 'border-red-700/20 bg-red-700/10 text-red-900',
  },
  CANCELLED: {
    label: 'Dibatalkan',
    className: 'border-stone-500/20 bg-stone-500/10 text-stone-700',
  },
}
