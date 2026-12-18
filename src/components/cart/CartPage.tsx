'use client'

import { useStore } from '@/store/useStore'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ShoppingBag, Package, Minus, Plus, Trash2 } from 'lucide-react'

const CartPage = () => {
  const { cart, updateQuantity, removeFromCart, navigate } = useStore()
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0)

  const handleProceed = () => {
    navigate('checkout')
  }

  if (cart.length === 0) return (
    <main className="mx-auto max-w-3xl px-4 py-20 text-center">
      <ShoppingBag className="h-16 w-16 text-[#8A8578] mx-auto mb-4" />
      <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold mb-2">Your cart is empty</h2>
      <p className="text-[#8A8578] mb-6">Discover our exquisite collection and add your favorites.</p>
      <Button onClick={() => navigate('products')} className="gold-gradient text-black tracking-wider uppercase text-xs">Browse Collection</Button>
    </main>
  )

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <h1 className="font-[family-name:var(--font-playfair)] text-2xl font-bold gold-text mb-6 sm:mb-8 sm:text-3xl">Shopping Cart</h1>
      <div className="space-y-3 mb-8 sm:space-y-4">
        {cart.map(item => (
          <div key={item.productId} className="flex flex-col gap-3 rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] p-4 sm:flex-row sm:items-center sm:gap-5">
            <div className="flex min-w-0 flex-1 items-start gap-4">
              <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-md bg-[#1E1E1E] sm:h-20 sm:w-16">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Package className="h-6 w-6 text-gold/20" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-[family-name:var(--font-playfair)] font-semibold leading-snug truncate">{item.name}</h3>
                <p className="mt-1 text-sm text-[#8A8578]">{item.capacity} &middot; {item.category}</p>
                <p className="mt-1.5 text-sm text-[#8A8578] sm:hidden">
                  Unit price <span className="font-medium text-gold">PKR {item.price.toLocaleString()}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[rgba(201,168,76,0.1)] pt-3 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0">
              <div className="flex items-center gap-1 rounded-full border border-[rgba(201,168,76,0.2)] px-1 py-0.5">
                <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} aria-label="Decrease quantity" className="p-1.5 text-[#8A8578] transition-colors hover:text-gold"><Minus className="h-4 w-4" /></button>
                <span className="w-6 text-center text-sm tabular-nums">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} aria-label="Increase quantity" className="p-1.5 text-[#8A8578] transition-colors hover:text-gold"><Plus className="h-4 w-4" /></button>
              </div>
              <p className="whitespace-nowrap font-semibold sm:w-32 sm:text-right">PKR {(item.price * item.quantity).toLocaleString()}</p>
              <button onClick={() => removeFromCart(item.productId)} aria-label="Remove item" className="p-1.5 text-[#8A8578] transition-colors hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
      <Separator className="bg-[rgba(201,168,76,0.15)] mb-6" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="shrink-0">
          <p className="text-[#8A8578] text-sm">Total ({cart.reduce((s, i) => s + i.quantity, 0)} items)</p>
          <p className="text-2xl font-bold gold-text whitespace-nowrap">PKR {total.toLocaleString()}</p>
        </div>
        <Button onClick={handleProceed} className="gold-gradient text-black font-semibold w-full px-8 py-6 text-sm tracking-[0.15em] uppercase hover:opacity-90 sm:w-auto">
          Proceed to Checkout
        </Button>
      </div>
    </main>
  )
}

export default CartPage
