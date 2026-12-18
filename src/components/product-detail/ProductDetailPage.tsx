'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { useStore } from '@/store/useStore'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { ArrowLeft, ShoppingBag, Package, Minus, Plus, ChevronLeft, ChevronRight, Star, Quote, ShoppingCart, ArrowRight } from 'lucide-react'
import { ConfettiButton } from '@/registry/magicui/confetti'
import type { Product } from '@/types'

const reviews = [
  { name: 'Ayesha Khan', location: 'Lahore', rating: 5, text: 'Absolutely mesmerising fragrance! Lasted all day and received so many compliments. Will definitely purchase again.', avatar: 'AK' },
  { name: 'Usman Malik', location: 'Karachi', rating: 5, text: 'Premium quality perfume at an affordable price. The packaging was elegant and delivery was prompt.', avatar: 'UM' },
  { name: 'Fatima Ali', location: 'Islamabad', rating: 4, text: 'Lovely scent profile! Very unique and sophisticated. Perfect for special occasions. A little goes a long way.', avatar: 'FA' },
]

const ProductDetailPage = () => {
  const { selectedProductId, navigate, addToCart, products, setProducts } = useStore()
  const product = products.find(p => p.id === selectedProductId)
  const [notFound, setNotFound] = useState(false)
  const [detailLoadedId, setDetailLoadedId] = useState<string | null>(null)
  const [qty, setQty] = useState(1)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [addedToCart, setAddedToCart] = useState(false)

  useEffect(() => {
    if (!selectedProductId) return
    if (detailLoadedId === selectedProductId) return
    let cancelled = false

    const load = async () => {
      try {
        const res = await fetch(`/api/products/${selectedProductId}`, { cache: 'force-cache' })
        if (!res.ok) throw new Error('not found')
        const detail = await res.json()
        if (cancelled) return

        setProducts(prev => {
          const map = new Map<string, Product>(prev.map(p => [p.id, p]))
          map.set(detail.id, { ...(map.get(detail.id) || {}), ...detail } as Product)
          return Array.from(map.values())
        })
        setDetailLoadedId(detail.id)

        fetch(`/api/products?category=${encodeURIComponent(detail.category)}`, { cache: 'force-cache' })
          .then(r => (r.ok ? r.json() : []))
          .then((related: Product[]) => {
            if (cancelled || !Array.isArray(related)) return
            setProducts(prev => {
              const map = new Map<string, Product>(prev.map(p => [p.id, p]))
              related.forEach(p => {
                if (!map.has(p.id)) map.set(p.id, p)
              })
              return Array.from(map.values())
            })
          })
          .catch(() => {})
      } catch {
        if (!cancelled) setNotFound(true)
      }
    }

    load()
    return () => { cancelled = true }
  }, [selectedProductId, detailLoadedId, setProducts])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentImageIndex(0)
    setAddedToCart(false)
  }, [product?.id])

  if (!product) {
    return notFound
      ? <div className="text-center py-20 text-[#8A8578]">Product not found.</div>
      : <div className="flex justify-center py-20"><Skeleton className="h-96 w-full max-w-4xl bg-[#1E1E1E]" /></div>
  }

  const relatedProducts = products
    .filter(p => p.id !== product.id && p.category === product.category)
    .slice(0, 4)

  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <button onClick={() => navigate('products')} className="flex items-center gap-2 text-[#8A8578] hover:text-gold mb-8 text-sm transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Collection
      </button>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="flex flex-col gap-3">
          {/* Main Image */}
          <div className="relative aspect-square rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] flex items-center justify-center overflow-hidden group">
            {(() => {
              const images = [product.imageFront, product.imageBack, product.imageLeft, product.imageRight].filter(Boolean) as string[]
              if (images.length === 0) return (
                <div className="text-center">
                  <Package className="h-20 w-20 text-gold/20 mx-auto mb-4" />
                  <p className="text-[#8A8578] text-sm">{product.category} Collection</p>
                </div>
              )
              return (
                <>
                  <Image key={currentImageIndex} src={images[currentImageIndex]} alt={`${product.name} - View ${currentImageIndex + 1}`} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover transition-opacity" />
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setCurrentImageIndex(i => (i - 1 + images.length) % images.length)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrentImageIndex(i => (i + 1) % images.length)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </>
              )
            })()}
          </div>

          {/* Thumbnail Images */}
          {(() => {
            const images = [product.imageFront, product.imageBack, product.imageLeft, product.imageRight].filter(Boolean) as string[]
            if (images.length <= 1) return null
            return (
              <div className="flex gap-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentImageIndex(i)}
                    className={`relative h-16 w-16 sm:h-20 sm:w-20 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                      i === currentImageIndex
                        ? 'border-gold shadow-[0_0_10px_rgba(201,168,76,0.3)]'
                        : 'border-[rgba(201,168,76,0.1)] opacity-60 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} - Thumb ${i + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )
          })()}
        </div>
        <div className="flex flex-col justify-center">
          <Badge className="w-fit mb-4 bg-gold/10 text-gold border-gold/20 text-xs">{product.category}</Badge>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold mb-4">{product.name}</h1>
          <p className="text-[#8A8578] leading-relaxed mb-6">{product.description}</p>
          <Separator className="bg-[rgba(201,168,76,0.15)] mb-6" />
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] p-3 text-center">
              <p className="text-xs text-[#8A8578] mb-1">Capacity</p>
              <p className="font-semibold">{product.capacity}</p>
            </div>
            <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] p-3 text-center">
              <p className="text-xs text-[#8A8578] mb-1">SKU</p>
              <p className="font-semibold text-sm">{product.sku}</p>
            </div>
            <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] p-3 text-center">
              <p className="text-xs text-[#8A8578] mb-1">Stock</p>
              <p className={`font-semibold ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>{product.stock > 0 ? 'In Stock' : 'Sold Out'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 mb-8">
            {product.regularPrice && product.regularPrice > product.price ? (
              <>
                <p className="text-3xl font-bold gold-text">PKR {product.price?.toLocaleString()}</p>
                <p className="text-lg text-[#6B6558] line-through">PKR {product.regularPrice?.toLocaleString()}</p>
                <span className="text-sm text-green-400">Save PKR {(product.regularPrice! - product.price!).toLocaleString()}</span>
              </>
            ) : (
              <p className="text-3xl font-bold gold-text">PKR {product.price?.toLocaleString()}</p>
            )}
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 rounded-lg border border-[rgba(201,168,76,0.2)] bg-[#141414]">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 text-[#8A8578] hover:text-gold transition-colors"><Minus className="h-4 w-4" /></button>
                <span className="w-8 text-center font-semibold">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="px-3 py-2 text-[#8A8578] hover:text-gold transition-colors"><Plus className="h-4 w-4" /></button>
              </div>
              <ConfettiButton
                className="flex-1 gold-gradient inline-flex items-center justify-center gap-2 text-black font-semibold py-6 text-sm tracking-[0.15em] uppercase hover:opacity-90 transition-opacity rounded-lg disabled:opacity-50"
                disabled={product.stock === 0}
                onClick={() => {
              const finalPrice = product.price
                  for (let i = 0; i < qty; i++) addToCart({ productId: product.id, name: product.name, price: finalPrice, category: product.category, capacity: product.capacity, image: product.imageFront || product.image })
                  toast.success(`${qty}x ${product.name} added to cart`)
                  setAddedToCart(true)
                  setQty(1)
                }}
              >
                <ShoppingBag className="h-4 w-4 mr-2" /> Add to Cart
              </ConfettiButton>
            </div>
            {addedToCart && (
              <ConfettiButton
                onClick={() => navigate('checkout')}
                className="gold-gradient w-full inline-flex items-center justify-center gap-2 text-black font-semibold py-6 text-sm tracking-[0.15em] uppercase hover:opacity-90 transition-opacity rounded-lg"
              >
                <ShoppingCart className="h-4 w-4" /> Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </ConfettiButton>
            )}
          </div>

          {/* Animated Reviews */}
          <ReviewCarousel reviews={reviews} />
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-12">
          <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold gold-text mb-6">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {relatedProducts.map(p => (
              <div
                key={p.id}
                onClick={() => navigate('product-detail', p.id)}
                className="cursor-pointer rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] p-3 transition-all hover:border-gold/30 hover:shadow-[0_0_20px_rgba(201,168,76,0.06)]"
              >
                <div className="relative aspect-square overflow-hidden rounded-md bg-[#1E1E1E] mb-3">
                  {p.imageFront || p.image ? (
                    <Image
                      src={(p.imageFront || p.image)!}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Package className="h-8 w-8 text-gold/20" />
                    </div>
                  )}
                </div>
                <h3 className="font-[family-name:var(--font-playfair)] text-sm font-semibold truncate mb-1">{p.name}</h3>
                <p className="text-gold text-sm font-semibold">PKR {p.price.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Client Reviews */}
      <div className="mt-16">
        <div className="mb-8 text-center">
          <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold gold-text">What Our Clients Say</h2>
          <p className="mt-2 text-sm text-[#8A8578]">Real reviews from our valued customers</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((review, i) => (
            <div
              key={i}
              className="group rounded-xl border border-[rgba(201,168,76,0.1)] bg-gradient-to-br from-[#141414] to-[#111111] p-6 transition-all duration-300 hover:border-gold/25 hover:shadow-[0_0_30px_rgba(201,168,76,0.06)]"
            >
              <div className="mb-3 flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star key={j} className={`h-3.5 w-3.5 ${j < review.rating ? 'fill-gold text-gold' : 'text-[#3A3A3A]'}`} />
                ))}
              </div>
              <p className="text-sm leading-relaxed text-[#C8C2B5] mb-4 line-clamp-3">"{review.text}"</p>
              <div className="flex items-center gap-3 pt-3 border-t border-[rgba(201,168,76,0.06)]">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold/20 to-gold/5 text-xs font-bold text-gold border border-gold/10">
                  {review.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#F5F0E8]">{review.name}</p>
                  <p className="text-[11px] text-[#6B6558]">{review.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}

function ReviewCarousel({ reviews }: { reviews: any[] }) {
  const [index, setIndex] = useState(0)
  const [animClass, setAnimClass] = useState('animate-slide-in')

  const next = useCallback(() => {
    setAnimClass('animate-slide-out')
    setTimeout(() => {
      setIndex(i => (i + 1) % reviews.length)
      setAnimClass('animate-slide-in')
    }, 600)
  }, [reviews.length])

  useEffect(() => {
    const timer = setInterval(next, 4000)
    return () => clearInterval(timer)
  }, [next])

  const review = reviews[index]
  if (!review) return null

  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-[rgba(201,168,76,0.12)] bg-gradient-to-br from-[#141414] to-[#1A1A1A]">
      <div className={`p-4 transition-all duration-500 ${animClass}`}>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold/20 to-gold/5 border border-gold/20">
            <Quote className="h-4 w-4 text-gold/60" />
          </div>
          <div className="flex-1">
            <div className="mb-1 flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-3 w-3 ${i < review.rating ? 'fill-gold text-gold' : 'text-[#3A3A3A]'}`} />
              ))}
            </div>
            <p className="text-xs leading-relaxed text-[#C8C2B5] italic line-clamp-2">"{review.text}"</p>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gold/15 text-[10px] font-bold text-gold">{review.avatar}</div>
              <div>
                <p className="text-xs font-semibold text-[#F5F0E8]">{review.name}</p>
                <p className="text-[9px] text-[#6B6558]">{review.location}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Dots */}
      <div className="flex justify-center gap-1.5 pb-3">
        {reviews.map((_, i) => (
          <button
            key={i}
            onClick={() => { setIndex(i); setAnimClass('animate-slide-in') }}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === index ? 'w-5 bg-gold' : 'w-1.5 bg-[#3A3A3A] hover:bg-[#6B6558]'}`}
          />
        ))}
      </div>
    </div>
  )
}

export default ProductDetailPage
