import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const [orders, products] = await Promise.all([
      db.order.findMany({
        orderBy: { createdAt: 'desc' },
        include: { items: true, user: true },
      }),
      db.product.findMany({ select: { id: true, name: true, image: true, imageFront: true } }),
    ])
    const productMap = Object.fromEntries(products.map(p => [p.id, p]))
    const mapped = orders.map(o => ({
      id: o.id,
      total: o.totalAmount,
      shippingCost: o.shippingCost || 0,
      name: o.fullName || o.user?.name || 'Guest',
      email: o.email || o.user?.email || '',
      status: o.status.toLowerCase(),
      paymentMethod: o.paymentMethod,
      paymentReceipt: o.paymentReceipt,
      confirmationSentAt: o.confirmationSentAt,
      items: JSON.stringify(o.items.map(i => {
        const prod = productMap[i.productId]
        return {
          name: prod?.name || i.productId,
          price: i.price,
          quantity: i.quantity,
          image: prod?.image || '',
          imageFront: prod?.imageFront || '',
        }
      })),
      createdAt: o.createdAt,
      cod: o.paymentMethod === 'cod' ? {
        fullName: o.fullName,
        phone: o.phone,
        email: o.email,
        houseNumber: o.houseNumber,
        street: o.street,
        city: o.city,
        province: o.province,
        postalCode: o.postalCode,
        orderNotes: o.orderNotes,
      } : null,
    }))
    return NextResponse.json(mapped)
  } catch (error) {
    console.error('Admin orders error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id } = body
    const status = String(body.status).toLowerCase()

    const existing = await db.order.findUnique({
      where: { id },
      include: { items: true },
    })
    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const prevStatus = existing.status.toLowerCase()
    const nextStatus = status

    if (nextStatus === 'returned' && prevStatus !== 'returned') {
      for (const item of existing.items) {
        await db.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        })
      }
    }

    const order = await db.order.update({
      where: { id },
      data: { status },
      include: { items: { include: { product: true } } },
    })

    return NextResponse.json({
      ...order,
      confirmationSentAt: existing.confirmationSentAt,
    })
  } catch (error) {
    console.error('Update order error:', error)
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { id, shippingCost } = body

    const existing = await db.order.findUnique({ where: { id }, include: { items: true } })
    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const itemsTotal = existing.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const newShipping = Number(shippingCost) || 0
    const newTotalAmount = itemsTotal + newShipping

    const order = await db.order.update({
      where: { id },
      data: { shippingCost: newShipping, totalAmount: newTotalAmount },
    })
    return NextResponse.json(order)
  } catch (error) {
    console.error('Toggle shipping error:', error)
    return NextResponse.json({ error: 'Failed to update shipping' }, { status: 500 })
  }
}
