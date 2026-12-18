'use client'

import { useState, useEffect, useRef } from 'react'
import { useStore } from '@/store/useStore'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { ArrowLeft, Truck, MapPin, Copy, Check, Upload, Landmark, X, ShieldCheck } from 'lucide-react'
import { fireConfetti } from '@/registry/magicui/confetti'

const IBAN = 'PK92 MUCB 0865 9981 3101 2104'

const CheckoutPage = () => {
  const { cart, cartTotal, clearCart, user, navigate } = useStore()
  const [paymentMethod, setPaymentMethod] = useState('')
  const [shippingCost, setShippingCost] = useState(0)
  const [freeShipping, setFreeShipping] = useState(false)
  const [processing, setProcessing] = useState(false)

  const [copied, setCopied] = useState(false)
  const [receipt, setReceipt] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [placedOrder, setPlacedOrder] = useState<{ id: string; total: number; paymentMethod: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const thankYouRef = useRef<HTMLDivElement>(null)
  const [orderIdCopied, setOrderIdCopied] = useState(false)

  const copyOrderId = async () => {
    if (!placedOrder?.id) return
    try {
      await navigator.clipboard.writeText(placedOrder.id)
      setOrderIdCopied(true)
      toast.success('Order ID copied')
      setTimeout(() => setOrderIdCopied(false), 2000)
    } catch {
      toast.error('Failed to copy')
    }
  }

  useEffect(() => {
    if (placedOrder && thankYouRef.current) {
      const t = setTimeout(() => {
        if (thankYouRef.current) fireConfetti(thankYouRef.current)
      }, 400)
      return () => clearTimeout(t)
    }
  }, [placedOrder])

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [houseNumber, setHouseNumber] = useState('')
  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [province, setProvince] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [orderNotes, setOrderNotes] = useState('')

  const total = cartTotal()

  useEffect(() => {
    fetch('/api/shipping')
      .then(r => r.json())
      .then(d => {
        setShippingCost(d.freeShipping ? 0 : d.flatRate)
        setFreeShipping(d.freeShipping)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!user) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFullName(user.name || '')
    setEmail(user.email || '')
  }, [user])

  const copyIban = async () => {
    try {
      await navigator.clipboard.writeText(IBAN)
      setCopied(true)
      toast.success('IBAN copied')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy. Please copy manually.')
    }
  }

  const handleReceipt = async (file: File) => {
    if (!file.type.startsWith('image/')) { toast.error('Please upload an image'); return }
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      setReceipt(data.url)
      toast.success('Payment receipt uploaded')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed')
    }
    setUploading(false)
  }

  const validateAddress = (): boolean => {
    if (!fullName) { toast.error('Please enter your full name'); return false }
    if (!phone) { toast.error('Please enter your phone number'); return false }
    if (!email) { toast.error('Please enter your email address'); return false }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error('Please enter a valid email address'); return false }
    if (!houseNumber) { toast.error('Please enter your house/flat number'); return false }
    if (!street) { toast.error('Please enter your street/area'); return false }
    if (!city) { toast.error('Please enter your city'); return false }
    if (!province) { toast.error('Please enter your province/state'); return false }
    return true
  }

  const handleOrder = async () => {
    if (!paymentMethod) {
      toast.error('Please select a payment method')
      return
    }

    if (!validateAddress()) return

    if (paymentMethod === 'bank' && !receipt) {
      toast.error('Please upload your payment receipt')
      return
    }

    setProcessing(true)
    try {
      const body: Record<string, any> = {
        userId: user?.id || null,
        items: cart.map(i => ({ productId: i.productId, quantity: i.quantity, price: i.price })),
        paymentMethod,
        paymentReceipt: paymentMethod === 'bank' ? receipt : null,
        totalAmount: total + (freeShipping ? 0 : shippingCost),
        shippingCost: freeShipping ? 0 : shippingCost,
        fullName,
        phone,
        email,
        houseNumber,
        street,
        city,
        province,
        postalCode: postalCode || null,
        orderNotes: orderNotes || null,
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (res.ok) {
        const data = await res.json().catch(() => null)
        const orderTotal = total + (freeShipping ? 0 : shippingCost)
        clearCart()
        setPlacedOrder({ id: data?.id || '', total: orderTotal, paymentMethod })
        try {
          const fbq = (window as any).fbq
          if (typeof fbq === 'function') {
            fbq('track', 'Purchase', {
              value: orderTotal,
              currency: 'PKR',
              content_type: 'product',
              content_ids: cart.map(i => i.productId),
              num_items: cart.reduce((s, i) => s + i.quantity, 0),
              order_id: data?.id || '',
            })
          }
        } catch {}
      } else {
        const data = await res.json().catch(() => null)
        toast.error(data?.error || 'Failed to place order')
      }
    } catch {
      toast.error('Something went wrong')
    }
    setProcessing(false)
  }

  if (placedOrder) {
    const isBank = placedOrder.paymentMethod === 'bank'
    return (
      <main className="mx-auto max-w-md px-4 py-10 sm:py-16">
        <motion.div
          ref={thankYouRef}
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="rounded-lg border border-[rgba(201,168,76,0.25)] bg-[#141414] px-5 py-10 text-center sm:px-8"
        >
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full gold-gradient">
            <Check className="h-8 w-8 text-black" strokeWidth={3} />
          </div>

          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold gold-text">Thank you!</h1>
          <p className="mt-2 text-sm text-[#8A8578] sm:text-base">Your order has been placed successfully.</p>

          <div className="mx-auto mt-7 max-w-sm rounded-lg border border-[rgba(201,168,76,0.12)] bg-[#1E1E1E] p-4 text-left text-sm">
            <div className="flex items-start justify-between gap-3 pb-2">
              <span className="shrink-0 text-[#8A8578]">Order ID</span>
              <button
                type="button"
                onClick={copyOrderId}
                title="Copy Order ID"
                className="group flex min-w-0 items-center gap-1.5 font-mono text-xs text-[#F5F0E8] transition-colors hover:text-gold"
              >
                <span className="break-all text-left">{placedOrder.id || '—'}</span>
                {orderIdCopied ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-gold" />
                ) : (
                  <Copy className="h-3.5 w-3.5 shrink-0 text-[#8A8578] group-hover:text-gold" />
                )}
              </button>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-[rgba(201,168,76,0.1)] pt-2">
              <span className="text-[#8A8578]">Total</span>
              <span className="whitespace-nowrap font-semibold gold-text">PKR {placedOrder.total.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-[rgba(201,168,76,0.1)] pt-2 mt-2">
              <span className="text-[#8A8578]">Payment</span>
              <span className="font-medium text-[#F5F0E8]">{isBank ? 'Bank Transfer' : 'Cash on Delivery'}</span>
            </div>
          </div>

          <p className="mx-auto mt-5 max-w-sm text-xs leading-relaxed text-[#8A8578] sm:text-sm">
            {isBank
              ? 'We will verify your payment receipt and confirm your order shortly.'
              : 'You will pay in cash when your order is delivered.'}
          </p>

          <div className="mt-8">
            <Button
              onClick={() => navigate('home')}
              className="gold-gradient text-black font-semibold px-8 py-6 text-sm tracking-[0.15em] uppercase hover:opacity-90"
            >
              Continue Shopping
            </Button>
          </div>
        </motion.div>
      </main>
    )
  }

  if (cart.length === 0) {
    navigate('cart')
    return null
  }

  const inputClass = "mt-1 border-[rgba(201,168,76,0.2)] bg-[#1E1E1E] text-[#F5F0E8] placeholder:text-[#8A8578]"
  const labelClass = "text-[#8A8578] text-sm"
  const methodBtn = (active: boolean) =>
    `rounded-lg border p-4 text-center text-sm font-semibold transition-all ${active ? 'border-gold bg-gold/10 text-gold' : 'border-[rgba(201,168,76,0.1)] text-[#8A8578] hover:border-gold/30'}`
  const grandTotal = total + (freeShipping ? 0 : shippingCost)

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <button onClick={() => navigate('cart')} className="flex items-center gap-2 text-[#8A8578] hover:text-gold mb-6 text-sm sm:mb-8"><ArrowLeft className="h-4 w-4" /> Back to Cart</button>
      <h1 className="font-[family-name:var(--font-playfair)] text-2xl font-bold gold-text mb-6 sm:mb-8 sm:text-3xl">Checkout</h1>

      <div className="space-y-6">
        {user && (
          <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] p-4 sm:p-6">
            <h3 className="font-semibold mb-4"><Truck className="h-4 w-4 text-gold inline mr-2" /> Delivery Details</h3>
            <div className="space-y-3 text-sm">
              <p><span className="text-[#8A8578]">Email:</span> {user.email}</p>
              <p><span className="text-[#8A8578]">Name:</span> {user.name || 'N/A'}</p>
            </div>
          </div>
        )}

        <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] p-4 sm:p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><MapPin className="h-4 w-4 text-gold" /> Delivery Address</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label className={labelClass}>Full Name <span className="text-red-400">*</span></Label>
                <Input
                  placeholder="John Doe"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <Label className={labelClass}>Phone Number <span className="text-red-400">*</span></Label>
                <Input
                  placeholder="03XX-XXXXXXX"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <Label className={labelClass}>Email Address <span className="text-red-400">*</span></Label>
              <Input
                type="email"
                required
                placeholder="john@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className={inputClass}
              />
              <p className="mt-1.5 text-xs text-[#6B6558]">Order confirmation will be sent to this email</p>
            </div>

            <Separator className="bg-[rgba(201,168,76,0.1)]" />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <Label className={labelClass}>House / Flat Number <span className="text-red-400">*</span></Label>
                <Input
                  placeholder="House #12"
                  value={houseNumber}
                  onChange={e => setHouseNumber(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <Label className={labelClass}>Street / Area <span className="text-red-400">*</span></Label>
                <Input
                  placeholder="Main Boulevard, Gulberg"
                  value={street}
                  onChange={e => setStreet(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <Label className={labelClass}>City <span className="text-red-400">*</span></Label>
                <Input
                  placeholder="Lahore"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <Label className={labelClass}>Province / State <span className="text-red-400">*</span></Label>
                <Input
                  placeholder="Punjab"
                  value={province}
                  onChange={e => setProvince(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <Label className={labelClass}>Postal Code <span className="text-[#6B6558]">(optional)</span></Label>
                <Input
                  placeholder="54000"
                  value={postalCode}
                  onChange={e => setPostalCode(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <Label className={labelClass}>Order Notes <span className="text-[#6B6558]">(optional)</span></Label>
              <textarea
                placeholder='Jaise: "Gate ke bahar call karna."'
                value={orderNotes}
                onChange={e => setOrderNotes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[rgba(201,168,76,0.2)] bg-[#1E1E1E] px-4 py-3 text-sm text-[#F5F0E8] placeholder:text-[#8A8578] outline-none transition-all focus:border-gold focus:ring-1 focus:ring-gold/30 min-h-[80px] resize-y"
              />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] p-4 sm:p-6">
          <h3 className="font-semibold mb-4">Payment Method</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              onClick={() => setPaymentMethod('bank')}
              className={methodBtn(paymentMethod === 'bank')}
            >
              <Landmark className="h-4 w-4 mx-auto mb-1.5" />
              Bank Transfer
            </button>
            <button
              onClick={() => setPaymentMethod('cod')}
              className={methodBtn(paymentMethod === 'cod')}
            >
              <Truck className="h-4 w-4 mx-auto mb-1.5" />
              Cash on Delivery
            </button>
          </div>

          {paymentMethod === 'bank' && (
            <div className="mt-4 space-y-4">
              <div className="rounded-lg border border-gold/30 bg-[#0E0E0E] p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <span className="shrink-0 text-xs uppercase tracking-widest text-[#8A8578]">Account Title</span>
                    <span className="text-right text-sm font-semibold text-[#F5F0E8]">SUMEIA BATOOL AND UBAID AHSAN</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="shrink-0 text-xs uppercase tracking-widest text-[#8A8578]">Bank</span>
                    <span className="text-right text-sm font-semibold text-[#F5F0E8]">MCB Bank Limited (Muslim Commercial Bank)</span>
                  </div>
                </div>

                <div className="my-3 border-t border-[rgba(201,168,76,0.2)]" />

                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-widest text-[#8A8578] mb-1">IBAN</p>
                    <p className="font-mono text-sm sm:text-base font-semibold text-gold break-all">{IBAN}</p>
                  </div>
                  <button
                    onClick={copyIban}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg border border-gold/40 px-3 py-2 text-xs font-semibold text-gold transition-colors hover:bg-gold/10"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy IBAN'}
                  </button>
                </div>
                <p className="mt-3 text-xs text-[#8A8578]">
                  Transfer the exact total amount, then upload the payment receipt below. Your order will be confirmed once the payment is verified.
                </p>
              </div>

              <div>
                <Label className={labelClass}>Payment Receipt / Screenshot <span className="text-red-400">*</span></Label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => {
                    const f = e.target.files?.[0]
                    if (f) handleReceipt(f)
                    e.target.value = ''
                  }}
                />

                {receipt ? (
                  <div className="mt-2 flex items-center gap-3 rounded-lg border border-[rgba(201,168,76,0.2)] bg-[#1E1E1E] p-3">
                    <img src={receipt} alt="Payment receipt" className="h-16 w-16 rounded-md object-cover border border-[rgba(201,168,76,0.15)]" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[#F5F0E8]">Receipt uploaded</p>
                      <p className="text-xs text-[#8A8578]">Admin will verify this before confirming your order.</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                        className="rounded-lg border border-[rgba(201,168,76,0.3)] px-3 py-1.5 text-xs text-gold hover:bg-gold/10 disabled:opacity-50"
                      >
                        Change
                      </button>
                      <button
                        onClick={() => setReceipt(null)}
                        aria-label="Remove receipt"
                        className="rounded-lg border border-[rgba(201,168,76,0.2)] p-1.5 text-[#8A8578] hover:text-red-400"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[rgba(201,168,76,0.3)] bg-[#1E1E1E] px-4 py-6 text-sm text-[#8A8578] transition-colors hover:border-gold/50 hover:text-gold disabled:opacity-50"
                  >
                    <Upload className="h-4 w-4" />
                    {uploading ? 'Uploading...' : 'Click to upload payment receipt'}
                  </button>
                )}
              </div>
            </div>
          )}

          {paymentMethod === 'cod' && (
            <p className="mt-4 flex items-center gap-2 rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#1E1E1E] px-4 py-3 text-xs text-[#8A8578]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gold" />
              No online payment needed — pay in cash when your order is delivered. No receipt upload required.
            </p>
          )}
        </div>

        <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] p-4 sm:p-6">
          <h3 className="font-semibold mb-4">Order Summary</h3>
          {cart.map(i => (
            <div key={i.productId} className="flex justify-between gap-3 text-sm mb-2">
              <span className="text-[#8A8578] min-w-0">{i.name} x{i.quantity}</span>
              <span className="shrink-0">PKR {(i.price * i.quantity).toLocaleString()}</span>
            </div>
          ))}
          <Separator className="bg-[rgba(201,168,76,0.15)] my-3" />
          <div className="flex justify-between text-sm mb-1">
            <span className="text-[#8A8578]">Shipping</span>
            <span className={freeShipping ? 'text-green-400' : ''}>{freeShipping ? 'FREE' : `PKR ${shippingCost.toLocaleString()}`}</span>
          </div>
          <Separator className="bg-[rgba(201,168,76,0.15)] my-3" />
          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>
            <span className="gold-text">PKR {grandTotal.toLocaleString()}</span>
          </div>
        </div>

        <Button
          className="w-full gold-gradient text-black font-semibold py-6 text-sm tracking-[0.15em] uppercase hover:opacity-90"
          disabled={processing || uploading}
          onClick={handleOrder}
        >
          {processing ? 'Processing...' : paymentMethod === 'bank' && !receipt ? 'Upload Receipt to Continue' : `Place Order PKR ${grandTotal.toLocaleString()}`}
        </Button>
      </div>
    </main>
  )
}

export default CheckoutPage
