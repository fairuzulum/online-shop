export type Role = 'ADMIN' | 'CUSTOMER'

export interface ApiEnvelope<T> {
  success: boolean
  message: string
  data: T
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  email: string
  role: Role
}

export interface Category {
  id: number
  name: string
}

export interface Product {
  id: number
  name: string
  description: string | null
  price: number
  stock: number
  imageUrl: string | null
  categoryName: string | null
}

export interface ProductPayload {
  name: string
  description: string
  price: number
  stock: number
  imageUrl: string
  categoryId: number
}

export interface CartItem {
  cartItemId: number
  productId: number
  productName: string
  price: number
  quantity: number
  subtotal: number
}

export interface Cart {
  cartId: number
  items: CartItem[]
  totalPrice: number
}

export type OrderStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED'

export interface OrderItem {
  productName: string
  quantity: number
  priceAtPurchase: number
}

export interface Order {
  orderId: number
  status: OrderStatus
  totalAmount: number
  createdAt: string
  items: OrderItem[]
  paymentUrl?: string | null
}

export interface PaymentConfig {
  enabled: boolean
  provider: string
  demoMode: boolean
}
