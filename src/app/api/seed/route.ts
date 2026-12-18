import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { createHash } from 'crypto'

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

export async function POST() {
  try {
    // Create admin user
    const admin = await db.user.upsert({
      where: { email: 'admin@seraphyne.com' },
      update: { passwordHash: hashPassword('admin123') },
      create: {
        email: 'admin@seraphyne.com',
        name: 'Admin',
        role: 'admin',
        verified: true,
        passwordHash: hashPassword('admin123'),
      },
    })

    // Create products
    const products = [
      {
        name: 'Noir Royale',
        description: 'A commanding blend of black amber, smoky oud, and leather that exudes power and sophistication. Designed for the modern gentleman who commands every room he enters.',
        price: 8500,
        category: 'Male',
        sku: 'SPR-M-001',
        stock: 50,
        capacity: '50ml',
        featured: true,
      },
      {
        name: 'Oud Mystique',
        description: 'Deep Cambodian oud intertwined with saffron threads and aged sandalwood. A rich, intoxicating fragrance that leaves an unforgettable trail of masculine elegance.',
        price: 12000,
        category: 'Male',
        sku: 'SPR-M-002',
        stock: 35,
        capacity: '50ml',
        featured: true,
      },
      {
        name: 'Vetiver Absolute',
        description: 'Fresh Haitian vetiver layered with bergamot and cedarwood. A refined, earthy composition that balances raw masculinity with polished sophistication.',
        price: 7200,
        category: 'Male',
        sku: 'SPR-M-003',
        stock: 40,
        capacity: '50ml',
        featured: false,
      },
      {
        name: 'Rose de Minuit',
        description: 'Turkish rose petals kissed by midnight jasmine and wrapped in warm musk. An enchanting floral symphony that captures the essence of timeless femininity.',
        price: 9800,
        category: 'Female',
        sku: 'SPR-W-001',
        stock: 45,
        capacity: '50ml',
        featured: true,
      },
      {
        name: 'Bouquet de Soie',
        description: 'Delicate peony and white tea harmonize with soft vanilla and iris root. A whisper-soft fragrance that drapes the wearer in silk-like elegance all day long.',
        price: 8200,
        category: 'Female',
        sku: 'SPR-W-002',
        stock: 55,
        capacity: '50ml',
        featured: true,
      },
      {
        name: 'Ambre Nuit',
        description: 'Golden amber fused with Turkish rose and a hint of warm spice. A seductive, warm fragrance that transitions beautifully from day to evening with effortless grace.',
        price: 10500,
        category: 'Female',
        sku: 'SPR-W-003',
        stock: 30,
        capacity: '50ml',
        featured: false,
      },
    ]

    for (const p of products) {
      await db.product.upsert({
        where: { sku: p.sku },
        update: {},
        create: p,
      })
    }

    // Create shipping config
    await db.shippingConfig.upsert({
      where: { id: 'default' },
      update: {},
      create: {
        id: 'default',
        flatRate: 250,
        freeShipping: false,
        label: 'Standard Delivery',
      },
    })

    return NextResponse.json({ success: true, message: 'Database seeded successfully' })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json({ error: 'Seed failed' }, { status: 500 })
  }
}
