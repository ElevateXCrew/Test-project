import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const orders = await db.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: { items: true, user: true },
    })

    const completedOrders = orders.filter(o => o.status.toLowerCase() === 'completed')
    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0)
    const totalShipping = completedOrders.reduce((sum, o) => sum + (o.shippingCost || 0), 0)
    const pendingRevenue = orders
      .filter(o => !['completed', 'cancelled', 'returned'].includes(o.status.toLowerCase()))
      .reduce((sum, o) => sum + o.totalAmount, 0)

    const revenueByPayment: Record<string, number> = {}
    orders.forEach(o => {
      if (o.status.toLowerCase() === 'completed') {
        const method = o.paymentMethod || 'unknown'
        revenueByPayment[method] = (revenueByPayment[method] || 0) + o.totalAmount
      }
    })

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - i)
      return d.toISOString().split('T')[0]
    }).reverse()

    const dailyRevenue = last7Days.map(date => {
      const dayOrders = completedOrders.filter(o =>
        o.createdAt.toISOString().split('T')[0] === date
      )
      return {
        date,
        revenue: dayOrders.reduce((sum, o) => sum + o.totalAmount, 0),
        orders: dayOrders.length,
      }
    })

    const monthlyRevenue: { month: string; revenue: number; orders: number }[] = []
    const monthMap = new Map<string, { revenue: number; orders: number }>()
    completedOrders.forEach(o => {
      const key = o.createdAt.toISOString().slice(0, 7)
      const existing = monthMap.get(key) || { revenue: 0, orders: 0 }
      existing.revenue += o.totalAmount
      existing.orders += 1
      monthMap.set(key, existing)
    })
    monthMap.forEach((val, key) => monthlyRevenue.push({ month: key, ...val }))
    monthlyRevenue.sort((a, b) => a.month.localeCompare(b.month))

    const revenueByProduct: Record<string, { name: string; revenue: number; quantity: number }> = {}
    const productIds = [...new Set(completedOrders.flatMap(o => o.items.map(i => i.productId)))]
    const products = await db.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true },
    })
    const productMap = Object.fromEntries(products.map(p => [p.id, p.name]))
    completedOrders.forEach(o => {
      o.items.forEach(item => {
        const name = productMap[item.productId] || item.productId
        if (!revenueByProduct[name]) {
          revenueByProduct[name] = { name, revenue: 0, quantity: 0 }
        }
        revenueByProduct[name].revenue += item.price * item.quantity
        revenueByProduct[name].quantity += item.quantity
      })
    })

    return NextResponse.json({
      summary: {
        totalRevenue: Math.round(totalRevenue),
        totalOrders: completedOrders.length,
        pendingRevenue: Math.round(pendingRevenue),
        totalShipping: Math.round(totalShipping),
        averageOrderValue: completedOrders.length ? Math.round(totalRevenue / completedOrders.length) : 0,
        totalItemsSold: completedOrders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0),
      },
      revenueByPayment: Object.entries(revenueByPayment).map(([method, amount]) => ({
        method,
        amount: Math.round(amount),
      })),
      dailyRevenue,
      monthlyRevenue,
      revenueByProduct: Object.values(revenueByProduct).sort((a, b) => b.revenue - a.revenue),
    })
  } catch (error) {
    console.error('Finance API error:', error)
    return NextResponse.json({ error: 'Failed to load finance data' }, { status: 500 })
  }
}
