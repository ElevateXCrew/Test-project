import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const config = await db.shippingConfig.findFirst({ where: { id: 'default' } })
    if (!config) {
      return NextResponse.json({ flatRate: 0, freeShipping: true, label: 'Standard Delivery' })
    }
    return NextResponse.json(config)
  } catch (error) {
    console.error('Admin shipping error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const config = await db.shippingConfig.upsert({
      where: { id: 'default' },
      update: body,
      create: { id: 'default', ...body },
    })
    return NextResponse.json(config)
  } catch (error) {
    console.error('Update shipping error:', error)
    return NextResponse.json({ error: 'Failed to update shipping' }, { status: 500 })
  }
}
