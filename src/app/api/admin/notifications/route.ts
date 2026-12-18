import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const [ordersResult, usersResult, productsResult] = await Promise.allSettled([
      db.order.findMany({
        take: 25,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          totalAmount: true,
          status: true,
          paymentMethod: true,
          createdAt: true,
          fullName: true,
          email: true,
          user: { select: { name: true, email: true } },
          items: { select: { quantity: true, product: { select: { name: true } } } },
        },
      }),
      db.user.findMany({
        take: 25,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
      }),
      db.product.findMany({
        where: { stock: { lte: 5 } },
        take: 10,
        orderBy: { stock: 'asc' },
        select: {
          id: true,
          name: true,
          stock: true,
          sku: true,
        },
      }),
    ])

    const recentOrders = ordersResult.status === 'fulfilled' ? ordersResult.value : []
    const recentUsers = usersResult.status === 'fulfilled' ? usersResult.value : []
    const lowStockProducts = productsResult.status === 'fulfilled' ? productsResult.value : []

    const orders = recentOrders.map((o) => ({
      id: `order-${o.id}`,
      type: 'order' as const,
      priority: o.status === 'Pending' ? 'high' as const : o.status === 'Processing' ? 'medium' as const : 'low' as const,
      title: o.status === 'Pending'
        ? `New order awaiting confirmation`
        : o.status === 'Processing'
          ? `Order is being processed`
          : o.status === 'Shipped'
            ? `Order has been shipped`
            : o.status === 'Completed'
              ? `Order completed successfully`
              : `Order ${o.status.toLowerCase()}`,
      subtitle: `${o.fullName || o.user?.name || o.email || o.user?.email || 'Guest'} • PKR ${o.totalAmount}`,
      detail: o.items.map((i) => `${i.quantity}x ${i.product.name}`).join(', '),
      icon: o.status === 'Pending' ? 'clock' as const : o.status === 'Shipped' ? 'truck' as const : 'check-circle' as const,
      createdAt: o.createdAt.toISOString(),
      read: false,
    }))

    const users = recentUsers.map((u) => ({
      id: `user-${u.id}`,
      type: 'user' as const,
      priority: 'low' as const,
      title: u.role === 'admin'
        ? `New admin registered`
        : `New customer joined`,
      subtitle: `${u.name || 'Unknown'} • ${u.email}`,
      detail: `Registered as ${u.role}`,
      icon: u.role === 'admin' ? 'shield' as const : 'user-plus' as const,
      createdAt: u.createdAt.toISOString(),
      read: false,
    }))

    const stock = lowStockProducts.map((p) => ({
      id: `stock-${p.id}`,
      type: 'stock' as const,
      priority: p.stock === 0 ? 'high' as const : 'medium' as const,
      title: p.stock === 0 ? `Out of stock` : `Low stock alert`,
      subtitle: p.name,
      detail: p.stock === 0
        ? `SKU: ${p.sku} — 0 units remaining`
        : `SKU: ${p.sku} — Only ${p.stock} unit${p.stock > 1 ? 's' : ''} left`,
      icon: p.stock === 0 ? 'alert-triangle' as const : 'package' as const,
      createdAt: new Date().toISOString(),
      read: false,
    }))

    const allNotifications = [...orders, ...users, ...stock]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({
      notifications: allNotifications,
      counts: {
        total: allNotifications.length,
        orders: orders.length,
        users: users.length,
        stock: stock.length,
        unread: allNotifications.length,
      },
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Notifications route error:', error)
    return NextResponse.json(
      { error: 'Failed to load notifications', details: String(error) },
      { status: 500 }
    )
  }
}
