import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { sendOrderReceivedEmail } from '@/lib/email'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, items, paymentMethod, paymentPhone, paymentReceipt, totalAmount, shippingCost, fullName, phone, email, houseNumber, street, city, province, postalCode, orderNotes } = body

    if (paymentMethod === 'bank' && !paymentReceipt) {
      return NextResponse.json({ error: 'Payment receipt is required for bank transfer' }, { status: 400 })
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'A valid email address is required for order confirmation' }, { status: 400 })
    }

    const lastOrder = await db.order.findFirst({
      where: { id: { startsWith: 'S-OID-' } },
      orderBy: { id: 'desc' },
      select: { id: true },
    })
    const lastNum = lastOrder ? parseInt(lastOrder.id.replace('S-OID-', ''), 10) || 0 : 0
    const orderId = `S-OID-${String(lastNum + 1).padStart(2, '0')}`

    const [order] = await db.$transaction([
      db.order.create({
        data: {
          id: orderId,
          userId: userId || null,
          totalAmount,
          shippingCost,
          paymentMethod,
          paymentPhone,
          paymentReceipt: paymentReceipt || null,
          fullName,
          phone,
          email,
          houseNumber,
          street,
          city,
          province,
          postalCode,
          orderNotes,
          items: {
            create: items.map((item: { productId: string; quantity: number; price: number }) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: { items: true },
      }),
      ...items.map((item: { productId: string; quantity: number }) =>
        db.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        })
      ),
    ])

    const products = await db.product.findMany({
      where: { id: { in: items.map((i: { productId: string }) => i.productId) } },
      select: { id: true, name: true },
    })
    const productMap = Object.fromEntries(products.map((p) => [p.id, p.name]))

    let emailSentAt: Date | null = null

    const emailResult = await sendOrderReceivedEmail({
      orderId: order.id,
      customerName: fullName || 'Customer',
      email,
      totalAmount: order.totalAmount,
      shippingCost: order.shippingCost || 0,
      paymentMethod: paymentMethod || '',
      items: items.map((item: { productId: string; quantity: number; price: number }) => ({
        name: productMap[item.productId] || 'Product',
        quantity: item.quantity,
        price: item.price,
      })),
    })

    if (emailResult.ok) {
      emailSentAt = new Date()
      await db.order.update({
        where: { id: order.id },
        data: { confirmationSentAt: emailSentAt },
      }).catch((err) => console.error('Failed to mark email sent:', err))
    } else {
      console.error(`Order ${order.id} email not sent after retries:`, emailResult.error)
    }

    return NextResponse.json({ ...order, emailSentAt, confirmationSentAt: emailSentAt ?? order.confirmationSentAt ?? null })
  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
