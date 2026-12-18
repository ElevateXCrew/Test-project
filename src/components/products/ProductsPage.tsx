'use client'

import { useState, useEffect, useMemo } from 'react'
import { useStore } from '@/store/useStore'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Search, X } from 'lucide-react'
import ProductCard from './ProductCard'

const ProductsPage = () => {
  const { categoryFilter, setCategoryFilter, products, setProducts } = useStore()
  const [loading, setLoading] = useState(products.length === 0)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (products.length > 0) return
    fetch('/api/products', { cache: 'force-cache' })
      .then(r => r.ok ? r.json() : [])
      .then(d => {
        const arr = Array.isArray(d) ? d : []
        setProducts(arr)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [products.length, setProducts])

  const filteredProducts = useMemo(() => {
    let result = products
    if (categoryFilter !== 'all') {
      result = result.filter(p => p.category === categoryFilter)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      )
    }
    return result
  }, [products, categoryFilter, search])

  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-10 text-center">
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold gold-text mb-3">Our Collection</h1>
        <p className="text-[#8A8578]">Explore our handpicked selection of luxury fragrances</p>
      </div>

      <div className="mb-8 flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8578]" />
          <Input
            placeholder="Search fragrances..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border-[rgba(201,168,76,0.2)] bg-[#141414] pl-10 pr-10 text-[#F5F0E8] placeholder:text-[#8A8578] focus:border-gold"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8578] hover:text-gold">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          {(['all', 'Male', 'Female'] as const).map(cat => (
            <Button
              key={cat} variant={categoryFilter === cat ? 'default' : 'outline'}
              className={categoryFilter === cat
                ? 'bg-gold text-black text-xs tracking-wider uppercase'
                : 'border-[rgba(201,168,76,0.2)] text-[#8A8578] hover:text-gold text-xs tracking-wider uppercase'
              }
              onClick={() => setCategoryFilter(cat)}
            >{cat === 'all' ? 'All' : cat}</Button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-96 rounded-lg bg-[#1E1E1E]" />)}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 text-[#8A8578]">No fragrances found matching your criteria.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 3} />)}
        </div>
      )}
    </main>
  )
}

export default ProductsPage
