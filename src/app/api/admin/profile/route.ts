import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { createHash } from 'crypto'

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { currentEmail, email, currentPassword, newPassword } = body

    if (!currentEmail) {
      return NextResponse.json({ error: 'Current email is required' }, { status: 400 })
    }

    const user = await db.user.findUnique({ where: { email: currentEmail } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: 'Current password is required' }, { status: 400 })
      }
      if (hashPassword(currentPassword) !== user.passwordHash) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 401 })
      }
    }

    const updateData: Record<string, string> = {}
    if (email && email !== currentEmail) {
      updateData.email = email
    }
    if (newPassword) {
      updateData.passwordHash = hashPassword(newPassword)
    }

    if (Object.keys(updateData).length > 0) {
      await db.user.update({
        where: { id: user.id },
        data: updateData,
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Profile update error:', error)
    return NextResponse.json({ error: 'Update failed' }, { status: 500 })
  }
}
