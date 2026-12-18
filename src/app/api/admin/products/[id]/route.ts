import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const data: Record<string, unknown> = { ...body }
    delete data.id
    if ('regularPrice' in data) data.regularPrice = Number(data.regularPrice)
    if ('discount' in data && data.discount) data.discount = Number(data.discount)
    else data.discount = null
    if (data.regularPrice) {
      data.price = Number(data.regularPrice) - (Number(data.discount) || 0)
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
    const product = await db.product.update({ where: { id }, data })
    return NextResponse.json(product)
  } catch (error: any) {
    if (error?.code === 'P2002' && error?.meta?.target?.includes('sku')) {
      return NextResponse.json({ error: 'This SKU is already in use' }, { status: 409 })
    }
    console.error('Update product error:', error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to update product' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await db.product.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete product error:', error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to delete' }, { status: 500 })
  }
}
