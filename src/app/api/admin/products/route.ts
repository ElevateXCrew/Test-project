import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')

    const where: Record<string, unknown> = {}
    if (category) where.category = category
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { sku: { contains: search } },
      ]
    }

    const products = await db.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })
    const mapped = products.map(p => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      regularPrice: p.regularPrice,
      discount: p.discount,
      discountPrice: p.discountPrice,
      image: p.image,
      imageFront: p.imageFront,
      imageBack: p.imageBack,
      imageLeft: p.imageLeft,
      imageRight: p.imageRight,
      category: p.category,
      capacity: p.capacity,
      sizes: p.sizes,
      stock: p.stock,
      isVisible: p.isVisible,
      featured: p.featured,
      createdAt: p.createdAt,
      sku: p.sku,
      quantity: p.stock,
      trending: p.featured,
    }))
    return NextResponse.json(mapped, {
      headers: { 'Cache-Control': 'public, max-age=30, s-maxage=60' },
    })
  } catch (error) {
    console.error('Admin products error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const data: any = { ...body }
    delete data.id
    if ('regularPrice' in data) data.regularPrice = Number(data.regularPrice)
    if ('discount' in data && data.discount) data.discount = Number(data.discount)
    else data.discount = null
    if (data.regularPrice) {
      data.price = data.regularPrice - (data.discount || 0)
    } else if ('price' in data) {
      data.price = Number(data.price)
    }
    if ('discountPrice' in data) delete data.discountPrice
    ;['imageFront','imageBack','imageLeft','imageRight','image'].forEach(k => { if (data[k] === '' || data[k] === undefined) data[k] = null })
    if ('quantity' in data) { data.stock = Number(data.quantity); delete data.quantity }
    if ('trending' in data) { data.featured = Boolean(data.trending); delete data.trending }
    if (!data.sku || String(data.sku).trim() === '') {
      return NextResponse.json({ error: 'SKU is required' }, { status: 400 })
    }
    const product = await db.product.create({ data })
    return NextResponse.json(product)
  } catch (error: any) {
    if (error?.code === 'P2002' && error?.meta?.target?.includes('sku')) {
      return NextResponse.json({ error: 'This SKU is already in use' }, { status: 409 })
    }
    console.error('Create product error:', error)
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id } = body
    const data: any = { ...body }
    delete data.id
    if ('regularPrice' in data) data.regularPrice = Number(data.regularPrice)
    if ('discount' in data && data.discount) data.discount = Number(data.discount)
    else data.discount = null
    if (data.regularPrice) {
      data.price = data.regularPrice - (data.discount || 0)
    } else if ('price' in data) {
      data.price = Number(data.price)
    }
    if ('discountPrice' in data) delete data.discountPrice
    ;['imageFront','imageBack','imageLeft','imageRight','image'].forEach(k => { if (data[k] === '' || data[k] === undefined) data[k] = null })
    if (!data.sku || String(data.sku).trim() === '') {
      return NextResponse.json({ error: 'SKU is required' }, { status: 400 })
    }
    const product = await db.product.update({ where: { id }, data })
    return NextResponse.json(product)
  } catch (error) {
    console.error('Update product error:', error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to update product' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
    await db.product.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete product error:', error)
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 })
  }
}
