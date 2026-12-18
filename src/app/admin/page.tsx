'use client'

import { useState, useEffect } from 'react'
import { useStore } from '@/store/useStore'
import AdminDashboard from '@/components/ui/admin-dashboard'
import { Eye, EyeOff } from 'lucide-react'

export default function AdminPage() {
  const { user, setAuth } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  if (mounted && user?.role === 'admin') {
    return <AdminDashboard />
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) { setError('Please fill in all fields'); return }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email, password }),
      })
      const data = await res.json()
      if (data.user) {
        if (data.user.role !== 'admin') {
          setError('You do not have admin access')
          return
        }
        setAuth(data.user)
      } else {
        setError(data.error || 'Login failed')
      }
    } catch {
      setError('Something went wrong')
    }
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0A0A0A] via-[#141414] to-[#1A1A1A] p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-gold/20 to-gold/5 border border-gold/20">
            <span className="text-2xl font-bold gold-text">S</span>
          </div>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold gold-text">Admin Portal</h1>
          <p className="mt-2 text-sm text-[#8A8578]">Sign in to manage your store</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5 rounded-2xl border border-[rgba(201,168,76,0.15)] bg-[#141414]/80 p-8 backdrop-blur-sm">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#8A8578]">Email</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="admin@seraphyne.com"
              className="w-full rounded-lg border border-[rgba(201,168,76,0.2)] bg-[#1E1E1E] px-4 py-3 text-sm text-[#F5F0E8] placeholder:text-[#6B6558] outline-none transition-all focus:border-gold focus:ring-1 focus:ring-gold/30"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#8A8578]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-[rgba(201,168,76,0.2)] bg-[#1E1E1E] px-4 py-3 pr-12 text-sm text-[#F5F0E8] placeholder:text-[#6B6558] outline-none transition-all focus:border-gold focus:ring-1 focus:ring-gold/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8578] hover:text-gold transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-sm text-red-400">{error}</div>
          )}

          <button
            type="submit" disabled={loading}
            className="gold-gradient w-full rounded-lg px-4 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <p className="text-center text-xs text-[#6B6558]">
            Back to{' '}
            <a href="/" className="text-gold hover:underline">storefront</a>
          </p>
        </form>
      </div>
    </div>
  )
}
