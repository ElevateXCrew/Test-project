import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const revalidate = 30

const listSelect = {
  id: true,
  name: true,
  description: true,
  price: true,
  regularPrice: true,
  discount: true,
  discountPrice: true,
  category: true,
  capacity: true,
  sizes: true,
  sku: true,
  stock: true,
  imageFront: true,
  image: true,
  featured: true,
  createdAt: true,
} as const

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const featured = searchParams.get('featured')
    const sort = searchParams.get('sort')
    const search = searchParams.get('search')

    const where: Record<string, unknown> = {}
    where.isVisible = true
    if (category && category !== 'all') where.category = category
    if (featured === 'true') where.featured = true
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ]
    }

    if (sort === 'sales') {
      const products = await db.product.findMany({
        where,
        select: { ...listSelect, orderItems: { select: { quantity: true } } },
      })

      const sorted = products
        .map(p => {
          const { orderItems, ...rest } = p
          return {
            ...rest,
            totalSold: p.orderItems.reduce((sum, item) => sum + item.quantity, 0),
          }
        })
        .sort((a, b) => b.totalSold - a.totalSold)

      return NextResponse.json(sorted, {
        headers: {
          'Cache-Control': 'public, max-age=15, s-maxage=30, stale-while-revalidate=60',
          'Vercel-CDN-Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        },
      })
    }

    const products = await db.product.findMany({
      where,
      select: listSelect,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(products, {
      headers: {
        'Cache-Control': 'public, max-age=15, s-maxage=30, stale-while-revalidate=60',
        'Vercel-CDN-Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    })
  } catch (error) {
    console.error('Products fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
  }
}
