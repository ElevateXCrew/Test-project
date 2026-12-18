import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { createHash } from 'crypto'
import { generateToken } from '@/lib/auth'

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action, email, password, name, phone, gender } = body

    if (action === 'login') {
      const user = await db.user.findUnique({ where: { email } })
      if (!user) {
        return NextResponse.json({ error: 'No account found with this email' }, { status: 404 })
      }
      if (hashPassword(password || '') !== user.passwordHash) {
        return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
      }
      const token = generateToken(user.id)
      return NextResponse.json({
        token,
        user: { id: user.id, email: user.email, name: user.name, phone: user.phone, gender: user.gender, role: user.role },
      })
    }

    if (action === 'signup') {
      const existing = await db.user.findUnique({ where: { email } })
      if (existing) {
        return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 })
      }
      const user = await db.user.create({
        data: { email, name, phone, gender, verified: true, passwordHash: hashPassword(password || '') },
      })
      const token = generateToken(user.id)
      return NextResponse.json({
        token,
        user: { id: user.id, email: user.email, name: user.name, phone: user.phone, gender: user.gender, role: user.role },
      })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Auth error:', error)
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 })
  }
}
