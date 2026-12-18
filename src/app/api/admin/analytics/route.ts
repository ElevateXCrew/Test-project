import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const [orders, products, users, pageVisits] = await Promise.all([
      db.order.findMany({ include: { items: true } }),
      db.product.findMany(),
      db.user.findMany(),
      db.pageVisit.findMany(),
    ])

    const completedOrders = orders.filter(o => o.status.toLowerCase() === 'completed')
    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0)
    const totalOrders = orders.length
    const totalUsers = users.length
    const totalProducts = products.length
    const lowStockProducts = products.filter(p => p.stock > 0 && p.stock <= 5).length

    const monthlyRevenueData = (() => {
      const map: Record<string, number> = {}
      orders.forEach(o => {
        const m = new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
        map[m] = (map[m] || 0) + o.totalAmount
      })
      return Object.entries(map).map(([month, revenue]) => ({ month, revenue }))
    })()

    const ordersTrendData = (() => {
      const map: Record<string, number> = {}
      const now = new Date()
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now); d.setDate(d.getDate() - i)
        map[d.toLocaleDateString('en-US', { weekday: 'short' })] = 0
      }
      orders.forEach(o => {
        const label = new Date(o.createdAt).toLocaleDateString('en-US', { weekday: 'short' })
        if (label in map) map[label]++
      })
      return Object.entries(map).map(([day, orders]) => ({ day, orders }))
    })()

    const dailyUsersData = (() => {
      const map: Record<string, number> = {}
      const now = new Date()
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now); d.setDate(d.getDate() - i)
        map[d.toLocaleDateString('en-US', { weekday: 'short' })] = 0
      }
      users.forEach(u => {
        const label = new Date(u.createdAt).toLocaleDateString('en-US', { weekday: 'short' })
        if (label in map) map[label]++
      })
      return Object.entries(map).map(([day, users]) => ({ day, users }))
    })()

    const categoryData = (() => {
      const counts: Record<string, number> = {}
      products.forEach(p => { counts[p.category] = (counts[p.category] || 0) + 1 })
      const total = products.length || 1
      return Object.entries(counts).map(([name, count]) => ({ name, value: Math.round((count / total) * 100) }))
    })()

    const productInterest = (() => {
      const counts: Record<string, number> = {}
      orders.forEach(o => {
        o.items.forEach(i => {
          counts[i.productId] = (counts[i.productId] || 0) + i.quantity
        })
      })
      const productMap = Object.fromEntries(products.map(p => [p.id, p.name]))
      return Object.entries(counts)
        .map(([id, count]) => ({ name: productMap[id] || id, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
    })()

    const orderStatusData = (() => {
      const counts: Record<string, number> = {}
      orders.forEach(o => { counts[o.status] = (counts[o.status] || 0) + 1 })
      return Object.entries(counts).map(([status, count]) => ({ status: status.toLowerCase(), count }))
    })()

    const stockAlerts = products
      .filter(p => p.stock <= 5)
      .map(p => ({ id: p.id, name: p.name, image: p.image || '', imageFront: p.imageFront || '', category: p.category, quantity: p.stock }))

    const genderData = (() => {
      const counts: Record<string, number> = {}
      users.forEach(u => { counts[u.gender || 'Unknown'] = (counts[u.gender || 'Unknown'] || 0) + 1 })
      const total = users.length || 1
      return Object.entries(counts).map(([gender, count]) => ({ gender, count, percentage: Math.round((count / total) * 100) }))
    })()

    const salesByGender = (() => {
      const counts: Record<string, number> = {}
      const productMap = Object.fromEntries(products.map(p => [p.id, p.category]))
      orders.forEach(o => {
        o.items.forEach(i => {
          const cat = productMap[i.productId] || 'Unknown'
          counts[cat] = (counts[cat] || 0) + i.quantity
        })
      })
      const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1
      return Object.entries(counts).map(([category, count]) => ({ category, count, percentage: Math.round((count / total) * 100) }))
    })()

    const trendingCategories = (() => {
      const counts: Record<string, number> = {}
      orders.forEach(o => {
        o.items.forEach(i => {
          const p = products.find(pr => pr.id === i.productId)
          if (p) counts[p.category] = (counts[p.category] || 0) + i.quantity
        })
      })
      return Object.entries(counts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
    })()

    return NextResponse.json({
      kpis: { totalRevenue, totalOrders, totalUsers, totalProducts, lowStockProducts },
      monthlyRevenueData,
      ordersTrendData,
      dailyUsersData,
      categoryData,
      productInterest,
      orderStatusData,
      stockAlerts,
      trendingCategories,
      genderData,
      salesByGender,
      deviceData: (() => {
        const counts: Record<string, number> = {}
        pageVisits.forEach(v => { counts[v.deviceType] = (counts[v.deviceType] || 0) + 1 })
        const total = pageVisits.length || 1
        return Object.entries(counts).map(([deviceType, count]) => ({ deviceType, count, percentage: Math.round((count / total) * 100) }))
      })(),
    })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json({ error: 'Failed to load analytics' }, { status: 500 })
  }
}
