'use client'

import { useState } from 'react'
import { useStore } from '@/store/useStore'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { Eye, EyeOff } from 'lucide-react'

const AuthModal = () => {
  const { authModalOpen, setAuthModal, authModalContext, setAuth } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [gender, setGender] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleClose = () => { setAuthModal(false); setEmail(''); setPassword(''); setName(''); setPhone(''); setGender(''); setShowPassword(false) }

  const handleLogin = async () => {
    if (!email || !password) { toast.error('Please fill in all fields'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/auth', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email, password }),
      })
      const data = await res.json()
      if (data.user && data.token) {
        if (data.user.role === 'admin') {
          toast.error('Admins must log in through the admin portal')
          return
        }
        localStorage.setItem('seraphyne_token', data.token)
        setAuth(data.user)
        toast.success('Welcome back!')
        handleClose()
      } else { toast.error(data.error || 'Login failed') }
    } catch { toast.error('Something went wrong') }
    setLoading(false)
  }

  const handleSignup = async () => {
    if (!email || !name || !password) { toast.error('Please fill in all fields'); return }
    if (!gender) { toast.error('Please select your gender'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/auth', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'signup', email, name, phone, gender, password }),
      })
      const data = await res.json()
      if (data.user && data.token) {
        if (data.user.role === 'admin') {
          toast.error('Admin accounts cannot be created from the storefront')
          return
        }
        localStorage.setItem('seraphyne_token', data.token)
        setAuth(data.user)
        toast.success('Account created! Welcome to EXC Perfumes!')
        handleClose()
      } else { toast.error(data.error || 'Signup failed') }
    } catch { toast.error('Something went wrong') }
    setLoading(false)
  }

  return (
    <Dialog open={authModalOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-[#141414] border-[rgba(201,168,76,0.2)] max-w-md">
        <DialogHeader>
          <DialogTitle className="font-[family-name:var(--font-playfair)] gold-text text-center text-2xl">
            {authModalContext === 'signup' ? 'Create Account' : 'Welcome Back'}
          </DialogTitle>
        </DialogHeader>

        {authModalContext === 'login' && (
          <div className="space-y-4 pt-4">
            <div>
              <Label className="text-[#8A8578] text-sm">Email Address</Label>
              <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1 border-[rgba(201,168,76,0.2)] bg-[#1E1E1E]" />
            </div>
            <div>
              <Label className="text-[#8A8578] text-sm">Password</Label>
              <div className="relative mt-1">
                <Input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" className="border-[rgba(201,168,76,0.2)] bg-[#1E1E1E] pr-10" onKeyDown={e => e.key === 'Enter' && handleLogin()} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8578] hover:text-gold">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button className="w-full gold-gradient text-black font-semibold" onClick={handleLogin} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
            <p className="text-center text-sm text-[#8A8578]">
              Don&apos;t have an account?{' '}
              <button onClick={() => setAuthModal(true, 'signup')} className="text-gold hover:underline">Create one</button>
            </p>
          </div>
        )}

        {authModalContext === 'signup' && (
          <div className="space-y-4 pt-4">
            <div>
              <Label className="text-[#8A8578] text-sm">Full Name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="mt-1 border-[rgba(201,168,76,0.2)] bg-[#1E1E1E]" />
            </div>
            <div>
              <Label className="text-[#8A8578] text-sm">Email Address</Label>
              <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1 border-[rgba(201,168,76,0.2)] bg-[#1E1E1E]" />
            </div>
            <div>
              <Label className="text-[#8A8578] text-sm">Password</Label>
              <div className="relative mt-1">
                <Input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Create a password" className="border-[rgba(201,168,76,0.2)] bg-[#1E1E1E] pr-10" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8578] hover:text-gold">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <Label className="text-[#8A8578] text-sm">Phone (Optional)</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="03XX-XXXXXXX" className="mt-1 border-[rgba(201,168,76,0.2)] bg-[#1E1E1E]" />
            </div>
            <div>
              <Label className="text-[#8A8578] text-sm">Gender *</Label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                {['Male', 'Female'].map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`rounded-lg border py-2.5 text-sm font-medium transition-all ${
                      gender === g
                        ? 'border-gold bg-gold/10 text-gold'
                        : 'border-[rgba(201,168,76,0.1)] bg-[#1E1E1E] text-[#8A8578] hover:border-gold/30'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <Button className="w-full gold-gradient text-black font-semibold" onClick={handleSignup} disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
            <p className="text-center text-sm text-[#8A8578]">
              Already have an account?{' '}
              <button onClick={() => setAuthModal(true, 'login')} className="text-gold hover:underline">Sign in</button>
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default AuthModal
