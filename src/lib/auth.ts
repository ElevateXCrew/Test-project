import { createHmac } from 'crypto'

const SECRET = process.env.AUTH_SECRET || 'seraphyne-secret-key-change-in-production'

export function generateToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ id: userId })).toString('base64')
  const sig = createHmac('sha256', SECRET).update(payload).digest('hex')
  return `${payload}.${sig}`
}

export function verifyToken(token: string): string | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [payload, sig] = parts
  const expected = createHmac('sha256', SECRET).update(payload).digest('hex')
  if (sig !== expected) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64').toString())
    return data.id || null
  } catch {
    return null
  }
}
