'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useStore } from '@/store/useStore'
import { Button } from '@/components/ui/button'
import { ShoppingBag, LogOut, X, Menu } from 'lucide-react'

const Navbar = () => {
  const { navigate, cart, cartCount, user, setAuth, currentPage } = useStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const count = cartCount()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  return (
    <nav className="glass-dark sticky top-0 z-40 border-b border-[rgba(201,168,76,0.15)]">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center cursor-pointer" onClick={() => navigate('home')}>
          <Image src="/logo.webp" alt="EXC Perfumes" width={320} height={112} sizes="320px" priority className="h-[76px] w-auto max-w-[320px] object-contain flex-shrink-0" />
        </div>

        <div className="hidden md:flex items-center gap-8">
          <button onClick={() => navigate('home')} className={`text-sm tracking-widest uppercase transition-colors hover:text-gold ${currentPage === 'home' ? 'text-gold' : 'text-[#8A8578]'}`}>Home</button>
          <button onClick={() => navigate('about')} className={`text-sm tracking-widest uppercase transition-colors hover:text-gold ${currentPage === 'about' ? 'text-gold' : 'text-[#8A8578]'}`}>About</button>
          <button onClick={() => navigate('products')} className={`text-sm tracking-widest uppercase transition-colors hover:text-gold ${currentPage === 'products' ? 'text-gold' : 'text-[#8A8578]'}`}>Collection</button>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => navigate('cart')} className="relative text-[#8A8578] transition-colors hover:text-gold">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-xs font-bold text-black">
                {count}
              </span>
            )}
          </button>
          {mounted && user ? (
            <>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(201,168,76,0.4)] bg-[#1E1E1E] text-sm font-semibold text-[#F5F0E8]">
                {(user.name || user.email || 'U').charAt(0).toUpperCase()}
              </div>
              <button onClick={() => setAuth(null)} className="text-sm text-[#8A8578] hover:text-gold flex items-center gap-1">
                <LogOut className="h-4 w-4" /><span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="outline" size="sm"
                className="border-gold/40 text-gold hover:bg-gold hover:text-black text-xs tracking-wider uppercase"
                onClick={() => useStore.getState().setAuthModal(true, 'login')}
              >
                Sign In
              </Button>
              <Button
                size="sm"
                className="bg-gold text-black hover:brightness-110 text-xs tracking-wider uppercase font-semibold"
                onClick={() => useStore.getState().setAuthModal(true, 'signup')}
              >
                Sign Up
              </Button>
            </div>
          )}
          <button className="md:hidden text-[#8A8578]" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="border-t border-[rgba(201,168,76,0.15)] px-4 py-4 md:hidden flex flex-col gap-3">
          <button onClick={() => { navigate('home'); setMobileOpen(false) }} className="text-sm text-left tracking-widest uppercase text-[#8A8578] hover:text-gold">Home</button>
          <button onClick={() => { navigate('about'); setMobileOpen(false) }} className="text-sm text-left tracking-widest uppercase text-[#8A8578] hover:text-gold">About</button>
          <button onClick={() => { navigate('products'); setMobileOpen(false) }} className="text-sm text-left tracking-widest uppercase text-[#8A8578] hover:text-gold">Collection</button>
        </div>
      )}
    </nav>
  )
}

export default Navbar
