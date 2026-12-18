'use client'

import Image from 'next/image'
import { useStore } from '@/store/useStore'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Package, Plus, Eye } from 'lucide-react'
import { ConfettiButton } from '@/registry/magicui/confetti'
import type { Product } from '@/types'

const ProductCard = ({ product, priority = false }: { product: Product; priority?: boolean }) => {
  const { navigate, addToCart } = useStore()
  const imageSrc = product.imageFront || product.image
  return (
    <div className="group relative cursor-pointer rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#141414] p-4 transition-all duration-300 hover:border-gold/40 hover:shadow-[0_0_40px_rgba(201,168,76,0.35),0_0_80px_rgba(201,168,76,0.15)]">
      <div className="pointer-events-none absolute -inset-1 rounded-lg bg-gradient-to-b from-gold/30 via-gold/10 to-transparent opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100" />
        <div
        onClick={() => navigate('product-detail', product.id)}
        className="relative mb-4 aspect-[3/4] overflow-hidden rounded-md bg-[#1E1E1E]"
      >
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            priority={priority}
            loading={priority ? undefined : 'lazy'}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <Package className="h-10 w-10 text-gold/20 mx-auto mb-2" />
              <span className="text-xs text-[#8A8578]">{product.category}</span>
            </div>
          </div>
        )}
        {product.featured && (
          <Badge className="absolute top-2 left-2 bg-gold text-black text-[10px]">Featured</Badge>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
          <span className="flex items-center gap-1 text-gold text-xs tracking-wider uppercase">
            <Eye className="h-3 w-3" /> View Details
          </span>
        </div>
      </div>
      <h3
        className="font-[family-name:var(--font-playfair)] text-lg font-semibold mb-1 cursor-pointer hover:text-gold transition-colors"
        onClick={() => navigate('product-detail', product.id)}
      >{product.name}</h3>
      <p className="text-sm text-[#8A8578] mb-2">{product.capacity} &middot; {product.category}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {product.regularPrice && product.regularPrice > product.price ? (
            <>
              <p className="text-gold font-semibold">PKR {product.price.toLocaleString()}</p>
              <p className="text-xs text-[#6B6558] line-through">PKR {product.regularPrice.toLocaleString()}</p>
              <span className="text-[10px] text-green-400">-PKR {(product.regularPrice - product.price).toLocaleString()}</span>
            </>
          ) : (
            <p className="text-gold font-semibold">PKR {product.price.toLocaleString()}</p>
          )}
        </div>
        {product.stock <= 0 ? (
          <span className="text-[10px] text-red-400 font-semibold tracking-wider uppercase px-2 py-1 rounded bg-red-400/10">Sold Out</span>
        ) : (
          <ConfettiButton
            className="flex items-center gap-1.5 rounded-lg bg-gold/10 text-gold hover:bg-gold hover:text-black text-xs transition-all px-3 py-2 font-semibold tracking-wider uppercase"
            onClick={(e) => {
              e.stopPropagation()
              const finalPrice = product.price
              addToCart({ productId: product.id, name: product.name, price: finalPrice, category: product.category, capacity: product.capacity, image: product.imageFront || product.image })
              toast.success(`${product.name} added to cart`)
            }}
          >
            <Plus className="h-4 w-4" /> Add
          </ConfettiButton>
        )}
      </div>
    </div>
  )
}

export default ProductCard
