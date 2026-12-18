import { create } from 'zustand'
import type { Product } from '@/types'

export type Page = 'home' | 'products' | 'product-detail' | 'cart' | 'checkout' | 'about' | 'terms' | 'privacy'

export type CurrencyCode = 'USD' | 'PKR'

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$', PKR: '₨',
}

export function formatPrice(value: number | string, currency: CurrencyCode = 'PKR'): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return `${CURRENCY_SYMBOLS[currency]}${num.toLocaleString()}`
}

export interface CartItem {
  productId: string
  name: string
  price: number
  quantity: number
  category: string
  image?: string
  capacity: string
}

export interface AuthUser {
  id: string
  email: string
  name: string | null
  phone: string | null
  role: string
}

interface StoreState {
  // Navigation
  currentPage: Page
  selectedProductId: string | null
  navigate: (page: Page, productId?: string, pushState?: boolean) => void

  // Cart
  cart: CartItem[]
  addToCart: (item: Omit<CartItem, 'quantity'>) => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  cartTotal: () => number
  cartCount: () => number

  // Products catalog cache (shared across pages to avoid re-fetching)
  products: Product[]
  setProducts: (products: Product[] | ((prev: Product[]) => Product[])) => void

  // Auth
  user: AuthUser | null
  setAuth: (user: AuthUser | null) => void
  isAdmin: () => boolean

  // UI
  authModalOpen: boolean
  authModalContext: 'login' | 'signup'
  setAuthModal: (open: boolean, context?: 'login' | 'signup') => void

  // Category filter
  categoryFilter: 'all' | 'Male' | 'Female'
  setCategoryFilter: (cat: 'all' | 'Male' | 'Female') => void

  // Admin settings
  currency: CurrencyCode
  setCurrency: (c: CurrencyCode) => void
  avatarUrl: string | null
  setAvatarUrl: (url: string | null) => void
  navigateTo: (page: string) => void
}

export const useStore = create<StoreState>((set, get) => ({
  currentPage: 'home',
  selectedProductId: null,
  navigate: (page, productId, pushState = true) => {
    set({
      currentPage: page,
      selectedProductId: productId || null,
    })
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' })
      if (pushState) {
        const path = page === 'home' ? '/' : page === 'product-detail' && productId ? `/product/${productId}` : `/${page}`
        window.history.pushState({ page, productId }, '', path)
      }
    }
  },

  cart: [],
  products: [],
  setProducts: (products) =>
    set({
      products: typeof products === 'function' ? products(get().products) : products,
    }),
  addToCart: (item) => {
    const { cart } = get()
    const existing = cart.find(c => c.productId === item.productId)
    if (existing) {
      set({
        cart: cart.map(c =>
          c.productId === item.productId
            ? { ...c, quantity: c.quantity + 1 }
            : c
        ),
      })
    } else {
      set({ cart: [...cart, { ...item, quantity: 1 }] })
    }
  },
  removeFromCart: (productId) => set({
    cart: get().cart.filter(c => c.productId !== productId),
  }),
  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(productId)
      return
    }
    set({
      cart: get().cart.map(c =>
        c.productId === productId ? { ...c, quantity } : c
      ),
    })
  },
  clearCart: () => set({ cart: [] }),
  cartTotal: () => get().cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
  cartCount: () => get().cart.reduce((sum, item) => sum + item.quantity, 0),

  user: typeof window !== 'undefined' ? (() => {
    try {
      const stored = localStorage.getItem('seraphyne_user')
      return stored ? JSON.parse(stored) : null
    } catch { return null }
  })() : null,
  setAuth: (user) => {
    if (user) {
      localStorage.setItem('seraphyne_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('seraphyne_user')
      localStorage.removeItem('seraphyne_token')
    }
    set({ user })
  },
  isAdmin: () => get().user?.role === 'admin',

  authModalOpen: false,
  authModalContext: 'login',
  setAuthModal: (open, context) => set({
    authModalOpen: open,
    authModalContext: context || get().authModalContext,
  }),

  categoryFilter: 'all',
  setCategoryFilter: (categoryFilter) => set({ categoryFilter }),

  currency: 'PKR',
  setCurrency: (currency) => set({ currency }),
  avatarUrl: null,
  setAvatarUrl: (avatarUrl) => set({ avatarUrl }),
  navigateTo: (page) => {
    if (page === 'home') window.location.href = '/'
    else window.location.href = `/${page}`
  },
}))