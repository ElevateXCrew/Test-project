import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const config = await db.shippingConfig.findFirst({ where: { id: 'default' } })
    if (!config) {
      return NextResponse.json({ flatRate: 0, freeShipping: true })
    }
    return NextResponse.json(config)
  } catch (error) {
    console.error('Shipping config error:', error)
    return NextResponse.json({ error: 'Failed to fetch shipping config' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { flatRate, freeShipping } = body

    const existing = await db.shippingConfig.findFirst({ where: { id: 'default' } })

    if (existing) {
      await db.shippingConfig.update({
        where: { id: 'default' },
        data: { flatRate: Number(flatRate) || 0, freeShipping: Boolean(freeShipping) },
      })
    } else {
      await db.shippingConfig.create({
        data: { id: 'default', flatRate: Number(flatRate) || 0, freeShipping: Boolean(freeShipping) },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Shipping config update error:', error)
    return NextResponse.json({ error: 'Failed to update shipping config' }, { status: 500 })
  }
}
