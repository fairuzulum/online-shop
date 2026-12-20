import { loadSession, saveSession, type Session } from './session'
import type {
  ApiEnvelope,
  AuthResponse,
  Cart,
  Category,
  Order,
  PaymentConfig,
  Product,
  ProductPayload,
} from './types'

export class ApiError extends Error {
  status: number

  constructor(message: string, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface RequestOptions {
  auth?: boolean
  refresh?: boolean
}

function decodeExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const parsed = JSON.parse(window.atob(normalized)) as { exp?: unknown }
    return typeof parsed.exp === 'number' ? parsed.exp : null
  } catch {
    return null
  }
}

function expiresSoon(token: string | null, skewMs = 60_000): boolean {
  if (!token) return false
  const exp = decodeExpiry(token)
  if (exp === null) return false
  return exp * 1000 - Date.now() < skewMs
}

async function readJson<T>(response: Response): Promise<T | null> {
  const raw = await response.text()
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

let refreshPromise: Promise<Session | null> | null = null

function refreshSession(): Promise<Session | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const current = loadSession()
      if (!current) return null
      try {
        const response = await fetch(
          `/api/auth/refresh?refreshToken=${encodeURIComponent(current.refreshToken)}`,
          { method: 'POST' },
        )
        const body = await readJson<ApiEnvelope<AuthResponse>>(response)
        if (!response.ok || !body?.success || !body.data) {
          saveSession(null)
          return null
        }
        const next: Session = {
          accessToken: body.data.accessToken,
          refreshToken: body.data.refreshToken,
          email: body.data.email,
          role: body.data.role,
        }
        saveSession(next)
        return next
      } catch {
        return null
      }
    })().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  options: RequestOptions = {},
): Promise<T> {
  const { auth = true, refresh = true } = options
  const session = loadSession()

  if (auth && refresh && session && expiresSoon(session.accessToken)) {
    const refreshed = await refreshSession()
    if (!refreshed && !loadSession()) {
      throw new ApiError('Sesi sudah berakhir. Silakan masuk kembali.', 401)
    }
  }

  const execute = async (): Promise<Response> => {
    const headers = new Headers(init.headers)
    if (init.body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }
    if (auth) {
      const token = loadSession()?.accessToken
      if (token) headers.set('Authorization', `Bearer ${token}`)
    }
    try {
      return await fetch(path, { ...init, headers })
    } catch {
      throw new ApiError('Tidak dapat terhubung ke server. Coba lagi sebentar.')
    }
  }

  let response = await execute()

  if (auth && refresh && response.status === 401) {
    const refreshed = await refreshSession()
    if (refreshed) response = await execute()
  }

  const body = await readJson<ApiEnvelope<T>>(response)
  if (!response.ok || !body?.success) {
    if (response.status === 401) saveSession(null)
    throw new ApiError(body?.message ?? `Permintaan gagal (${response.status}).`, response.status)
  }
  return body.data
}

const json = (payload: unknown): string => JSON.stringify(payload)

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<AuthResponse>(
        '/api/auth/login',
        { method: 'POST', body: json({ email, password }) },
        { auth: false, refresh: false },
      ),
    register: (name: string, email: string, password: string) =>
      request<AuthResponse>(
        '/api/auth/register',
        { method: 'POST', body: json({ name, email, password }) },
        { auth: false, refresh: false },
      ),
  },
  products: {
    list: () => request<Product[]>('/api/products', {}, { auth: false }),
    get: (id: number) => request<Product>(`/api/products/${id}`, {}, { auth: false }),
    create: (payload: ProductPayload) =>
      request<Product>('/api/products', { method: 'POST', body: json(payload) }),
    update: (id: number, payload: ProductPayload) =>
      request<Product>(`/api/products/${id}`, { method: 'PUT', body: json(payload) }),
    remove: (id: number) =>
      request<null>(`/api/products/${id}`, { method: 'DELETE' }),
  },
  categories: {
    list: () => request<Category[]>('/api/categories', {}, { auth: false }),
    create: (name: string) =>
      request<Category>(`/api/categories?name=${encodeURIComponent(name)}`, {
        method: 'POST',
      }),
    remove: (id: number) =>
      request<null>(`/api/categories/${id}`, { method: 'DELETE' }),
  },
  cart: {
    get: () => request<Cart>('/api/cart'),
    add: (productId: number, quantity: number) =>
      request<Cart>('/api/cart/items', {
        method: 'POST',
        body: json({ productId, quantity }),
      }),
    update: (cartItemId: number, quantity: number) =>
      request<Cart>(`/api/cart/items/${cartItemId}?quantity=${quantity}`, {
        method: 'PUT',
      }),
    remove: (cartItemId: number) =>
      request<Cart>(`/api/cart/items/${cartItemId}`, { method: 'DELETE' }),
  },
  orders: {
    list: () => request<Order[]>('/api/orders'),
    get: (id: number) => request<Order>(`/api/orders/${id}`),
    checkout: () => request<Order>('/api/orders/checkout', { method: 'POST' }),
  },
  payment: {
    pay: (orderId: number) =>
      request<string>(
        `/api/payment/${orderId}/pay?returnOrigin=${encodeURIComponent(window.location.origin)}`,
        { method: 'POST' },
      ),
    simulate: (orderId: number) =>
      request<string>(`/api/payment/${orderId}/simulate`, { method: 'POST' }),
    config: () =>
      request<PaymentConfig>('/api/payment/config', {}, { auth: false }),
  },
}
