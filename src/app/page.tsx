'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useStore, type Page } from '@/store/useStore'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import WhatsAppWidget from '@/components/layout/WhatsAppWidget'
import HomePage from '@/components/home/HomePage'
import AuthModal from '@/components/auth/AuthModal'

const AboutPage = dynamic(() => import('@/components/about/AboutPage'))
const ProductsPage = dynamic(() => import('@/components/products/ProductsPage'))
const ProductDetailPage = dynamic(() => import('@/components/product-detail/ProductDetailPage'))
const CartPage = dynamic(() => import('@/components/cart/CartPage'))
const CheckoutPage = dynamic(() => import('@/components/checkout/CheckoutPage'))
const TermsPage = dynamic(() => import('@/components/terms/TermsPage'))
const PrivacyPage = dynamic(() => import('@/components/privacy/PrivacyPage'))

function parsePath(pathname: string): { page: Page; productId?: string } {
  if (pathname.startsWith('/product/')) {
    const id = pathname.split('/product/')[1]?.split('?')[0]
    return { page: 'product-detail', productId: id || undefined }
  }
  const map: Record<string, Page> = {
    '/': 'home',
    '/about': 'about',
    '/products': 'products',
    '/cart': 'cart',
    '/checkout': 'checkout',
    '/terms': 'terms',
    '/privacy': 'privacy',
  }
  return { page: map[pathname] || 'home' }
}

export default function Page() {
  const { currentPage, setAuth } = useStore()
  const navigate = useStore(s => s.navigate)

  useEffect(() => {
    const { page, productId } = parsePath(window.location.pathname)
    if (page !== 'home' || window.location.pathname !== '/') {
      navigate(page, productId, false)
    } else {
      window.history.replaceState({ page: 'home', productId: undefined }, '', '/')
    }

    const handlePopState = () => {
      const { page, productId } = parsePath(window.location.pathname)
      navigate(page, productId, false)
    }
    window.addEventListener('popstate', handlePopState)

    let idleId: number | undefined
    let timerId: ReturnType<typeof setTimeout> | undefined

    const deferredWork = () => {
      const token = localStorage.getItem('seraphyne_token')
      const stored = localStorage.getItem('seraphyne_user')
      if (token && !stored) {
        fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
          .then(r => r.json()).then(data => { if (data.user) setAuth(data.user) })
          .catch(() => { localStorage.removeItem('seraphyne_token') })
      }
      if (!sessionStorage.getItem('device_tracked')) {
        const ua = navigator.userAgent
        let deviceType: string
        if (/tablet|ipad|playbook|silk|android(?!.*mobi)/i.test(ua)) deviceType = 'tablet'
        else if (/mobi|ip(hone|od)|android|blackberry|opera mini|iemobile/i.test(ua)) deviceType = 'mobile'
        else deviceType = 'desktop'
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deviceType }),
        }).catch(() => {})
        sessionStorage.setItem('device_tracked', '1')
      }
    }

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    if (typeof w.requestIdleCallback === 'function') {
      idleId = w.requestIdleCallback(deferredWork, { timeout: 3000 })
    } else {
      timerId = setTimeout(deferredWork, 1500)
    }

    return () => {
      window.removeEventListener('popstate', handlePopState)
      if (idleId !== undefined && w.cancelIdleCallback) w.cancelIdleCallback(idleId)
      if (timerId) clearTimeout(timerId)
    }
  }, [])

  return (
    <div className="flex min-h-screen flex-col" style={{ background: '#0A0A0A' }}>
      <Navbar />
      <div className="flex-1">
        {currentPage === 'home' && <HomePage />}
        {currentPage === 'about' && <AboutPage />}
        {currentPage === 'products' && <ProductsPage />}
        {currentPage === 'product-detail' && <ProductDetailPage />}
        {currentPage === 'cart' && <CartPage />}
        {currentPage === 'checkout' && <CheckoutPage />}
        {currentPage === 'terms' && <TermsPage />}
        {currentPage === 'privacy' && <PrivacyPage />}
      </div>
      <Footer />
      <AuthModal />
      <WhatsAppWidget />
    </div>
  )
}
