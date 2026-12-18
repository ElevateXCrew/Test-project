'use client'

import Script from 'next/script'
import { useStore } from '@/store/useStore'
import { Separator } from '@/components/ui/separator'
import { Facebook, Instagram } from 'lucide-react'

const Footer = () => {
  const { navigate } = useStore()
  return (
    <footer className="mt-auto border-t border-[rgba(201,168,76,0.1)] bg-[#0A0A0A]">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <img src="/logo.webp" alt="EXC Perfumes" width={120} height={40} loading="lazy" decoding="async" className="h-10 w-auto max-w-[120px] object-contain flex-shrink-0" />
              <span className="font-[family-name:var(--font-playfair)] text-lg font-bold gold-text">EXC Perfumes</span>
            </div>
            <p className="text-sm text-[#8A8578] leading-relaxed">Curating the finest luxury fragrances for those who appreciate the art of perfumery.</p>
            <div className="mt-4 flex items-center gap-3">
              <a href="https://www.tiktok.com/@seraphyneperfume" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(201,168,76,0.2)] text-[#8A8578] transition-colors hover:border-gold hover:text-gold">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                </svg>
              </a>
              <a href="https://www.facebook.com/profile.php?id=61592038834730" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(201,168,76,0.2)] text-[#8A8578] transition-colors hover:border-gold hover:text-gold">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="https://www.instagram.com/seraphyne_perfume/?hl=en" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(201,168,76,0.2)] text-[#8A8578] transition-colors hover:border-gold hover:text-gold">
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3 tracking-wider uppercase text-gold">Quick Links</h4>
            <div className="flex flex-col gap-2">
              <button onClick={() => navigate('home')} className="text-sm text-[#8A8578] hover:text-gold text-left transition-colors">Home</button>
              <button onClick={() => navigate('about')} className="text-sm text-[#8A8578] hover:text-gold text-left transition-colors">About</button>
              <button onClick={() => navigate('products')} className="text-sm text-[#8A8578] hover:text-gold text-left transition-colors">Collection</button>
              <button onClick={() => navigate('terms')} className="text-sm text-[#8A8578] hover:text-gold text-left transition-colors">Terms & Conditions</button>
              <button onClick={() => navigate('privacy')} className="text-sm text-[#8A8578] hover:text-gold text-left transition-colors">Privacy Policy</button>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3 tracking-wider uppercase text-gold">Contact</h4>
            <p className="text-sm text-[#8A8578] leading-relaxed">For inquiries and concierge services, reach us on WhatsApp.</p>
            <a href="https://wa.me/923027156335" target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-sm text-gold hover:underline">WhatsApp Support</a>
            <div className="mt-4 pt-4 border-t border-[rgba(201,168,76,0.1)] flex items-center gap-1.5">
              <span className="text-xs text-[#8A8578]">Developed and Maintained by</span>
              <a href="https://elevatexcrew.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 group">
                <img src="/elevatexcrew.webp" alt="ElevateXcrew" width={64} height={16} loading="lazy" decoding="async" className="h-4 w-auto object-contain" />
                <span className="text-xs text-gold group-hover:underline font-medium">ElevateXCrew</span>
              </a>
            </div>
          </div>
        </div>
        <Separator className="bg-[rgba(201,168,76,0.1)] my-6" />
        <p className="text-center text-xs text-[#8A8578]">&copy; {new Date().getFullYear()} EXC Perfumes. All rights reserved.</p>
      </div>
      <Script src="https://cdn.zanderio.ai/widget/loader.js" data-id="wdg_f7EviaBIzpLRHErdTUdt0zhT" strategy="lazyOnload" />
    </footer>
  )
}

export default Footer
