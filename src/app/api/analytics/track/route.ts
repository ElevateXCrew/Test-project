import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const { deviceType } = await request.json()
    if (!['mobile', 'tablet', 'desktop'].includes(deviceType)) {
      return NextResponse.json({ error: 'Invalid device type' }, { status: 400 })
    }
    await db.pageVisit.create({ data: { deviceType } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
