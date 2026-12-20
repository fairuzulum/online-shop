import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useToast } from '../context/ToastContext'
import { api } from '../lib/api'
import { getErrorMessage } from '../lib/errors'
import type { Cart, ProductPayload } from '../lib/types'

export const queryKeys = {
  products: ['products'] as const,
  categories: ['categories'] as const,
  cart: ['cart'] as const,
  orders: ['orders'] as const,
  order: (id: number) => ['orders', id] as const,
}

export function useProducts() {
  return useQuery({
    queryKey: queryKeys.products,
    queryFn: api.products.list,
  })
}

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: api.categories.list,
  })
}

export function useCart(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.cart,
    queryFn: api.cart.get,
    enabled,
  })
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: ['product', id] as const,
    queryFn: () => api.products.get(id),
    enabled: Number.isFinite(id),
  })
}

export function useOrders() {
  return useQuery({
    queryKey: queryKeys.orders,
    queryFn: api.orders.list,
  })
}

export function useOrder(id: number, pollWhenPending = false) {
  return useQuery({
    queryKey: queryKeys.order(id),
    queryFn: () => api.orders.get(id),
    enabled: Number.isFinite(id),
    refetchInterval: (query) =>
      pollWhenPending && query.state.data?.status === 'PENDING' ? 5000 : false,
  })
}

export function usePaymentConfig() {
  return useQuery({
    queryKey: ['paymentConfig'] as const,
    queryFn: api.payment.config,
    staleTime: 60_000,
  })
}

export function useAddToCart() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  return useMutation({
    mutationFn: async ({ productId, quantity }: { productId: number; quantity: number }) => {
      // Pastikan request GET /api/cart (yang membuat cart) selesai dulu,
      // supaya POST item tidak balapan dan memicu duplicate user_id.
      await queryClient.ensureQueryData({
        queryKey: queryKeys.cart,
        queryFn: api.cart.get,
      })
      return api.cart.add(productId, quantity)
    },
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKeys.cart, cart)
      push('Produk ditambahkan ke keranjang.')
    },
    onError: (error) => push(getErrorMessage(error), 'error'),
  })
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  return useMutation({
    mutationFn: ({ cartItemId, quantity }: { cartItemId: number; quantity: number }) =>
      api.cart.update(cartItemId, quantity),
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKeys.cart, cart)
    },
    onError: (error) => push(getErrorMessage(error), 'error'),
  })
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  return useMutation({
    mutationFn: (cartItemId: number) => api.cart.remove(cartItemId),
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKeys.cart, cart)
      push('Produk dihapus dari keranjang.', 'info')
    },
    onError: (error) => push(getErrorMessage(error), 'error'),
  })
}

export function useCheckout() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  return useMutation({
    mutationFn: api.orders.checkout,
    onSuccess: (order) => {
      queryClient.setQueryData<Cart>(queryKeys.cart, {
        cartId: 0,
        items: [],
        totalPrice: 0,
      })
      void queryClient.invalidateQueries({ queryKey: queryKeys.products })
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders })
      void queryClient.invalidateQueries({ queryKey: queryKeys.order(order.orderId) })
      push('Checkout berhasil. Lanjutkan ke pembayaran.')
    },
    onError: (error) => push(getErrorMessage(error), 'error'),
  })
}

export function usePayOrder() {
  const { push } = useToast()
  return useMutation({
    mutationFn: (orderId: number) => api.payment.pay(orderId),
    onSuccess: (url) => {
      push('Mengarahkan ke halaman pembayaran Midtrans…', 'info')
      window.setTimeout(() => window.location.assign(url), 450)
    },
    onError: (error) => push(getErrorMessage(error), 'error'),
  })
}

export function useSimulatePayment() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  return useMutation({
    mutationFn: (orderId: number) => api.payment.simulate(orderId),
    onSuccess: (_data, orderId) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.order(orderId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders })
      push('Pembayaran berhasil disimulasikan. Status pesanan jadi PAID.')
    },
    onError: (error) => push(getErrorMessage(error), 'error'),
  })
}

export function useAdminProductMutation() {
  const queryClient = useQueryClient()
  const { push } = useToast()

  const save = useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: ProductPayload }) =>
      id === undefined ? api.products.create(payload) : api.products.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products })
      push('Produk tersimpan.')
    },
    onError: (error) => push(getErrorMessage(error), 'error'),
  })

  const remove = useMutation({
    mutationFn: (id: number) => api.products.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products })
      push('Produk dihapus.')
    },
    onError: (error) => push(getErrorMessage(error), 'error'),
  })

  return { save, remove }
}
