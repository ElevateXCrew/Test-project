'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useStore } from '@/store/useStore'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Star, ChevronRight } from 'lucide-react'

const FeaturedCard = ({ p }: { p: any }) => {
  const { navigate } = useStore()
  const imageSrc = p.imageFront || p.image

  return (
    <div
      onClick={() => navigate('product-detail', p.id)}
      className="group relative cursor-pointer rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] p-4 transition-all duration-300 hover:border-gold/40 hover:shadow-[0_0_40px_rgba(201,168,76,0.35),0_0_80px_rgba(201,168,76,0.15)]"
    >
      <div className="pointer-events-none absolute -inset-1 rounded-lg bg-gradient-to-b from-gold/30 via-gold/10 to-transparent opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative mb-4 aspect-[3/4] overflow-hidden rounded-md bg-[#1E1E1E]">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={p.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 25vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <Star className="h-8 w-8 text-gold/30 mx-auto mb-2" />
              <span className="text-xs text-[#8A8578]">{p.category}</span>
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
          <span className="flex items-center gap-1 text-gold text-xs tracking-wider uppercase">
            View Details <ChevronRight className="h-3 w-3" />
          </span>
        </div>
      </div>
      <h3 className="font-[family-name:var(--font-playfair)] text-lg font-semibold mb-1">{p.name}</h3>
      <p className="text-sm text-[#8A8578] mb-2">{p.capacity} &middot; {p.category}</p>
      <div className="flex items-center gap-2">
        {p.regularPrice && p.regularPrice > p.price ? (
          <>
            <p className="text-gold font-semibold">PKR {p.price.toLocaleString()}</p>
            <p className="text-xs text-[#6B6558] line-through">PKR {p.regularPrice.toLocaleString()}</p>
            <span className="text-[10px] text-green-400">-PKR {(p.regularPrice - p.price).toLocaleString()}</span>
          </>
        ) : (
          <p className="text-gold font-semibold">PKR {p.price.toLocaleString()}</p>
        )}
      </div>
    </div>
  )
}

const FeaturedSection = () => {
  const { navigate, products, setProducts } = useStore()
  const [loading, setLoading] = useState(products.length === 0)

  useEffect(() => {
    if (products.length > 0) return
    fetch('/api/products?sort=sales', { cache: 'force-cache' })
      .then(r => r.ok ? r.json() : [])
      .then(d => {
        const arr = Array.isArray(d) ? d : []
        setProducts(arr)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [products.length, setProducts])

  if (loading) return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-80 rounded-lg bg-[#1E1E1E]" />)}
      </div>
    </div>
  )

  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <div className="mb-12 text-center">
        <h2 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold gold-text mb-3">Featured Fragrances</h2>
        <p className="text-[#8A8578] max-w-lg mx-auto">Our most coveted scents, selected for their exceptional character and lasting impression.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.slice(0, 4).map(p => (
          <FeaturedCard key={p.id} p={p} />
        ))}
      </div>
      <div className="mt-10 text-center">
        <Button
          variant="outline"
          className="border-gold/30 text-gold hover:bg-gold/10 tracking-widest uppercase text-xs"
          onClick={() => navigate('products')}
        >
          View All Fragrances
        </Button>
      </div>
    </section>
  )
}

export default FeaturedSection
