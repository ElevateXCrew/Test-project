'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useStore } from '@/store/useStore'
import { Button } from '@/components/ui/button'

const HERO_IMAGES = [
  '/hero-1.webp',
  '/hero-2.webp',
  '/hero-3.webp',
  '/hero-4.webp',
  '/hero-5.webp',
]

const Hero = () => {
  const { navigate } = useStore()
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setSlide(i => (i + 1) % HERO_IMAGES.length)
    }, 4000)
    return () => clearInterval(id)
  }, [])

  return (
    <section className="relative flex min-h-[85vh] flex-col items-center justify-center overflow-hidden bg-[#0A0A0A] px-4 text-center">
      {HERO_IMAGES.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          priority={i === 0}
          sizes="100vw"
          className={`object-cover transition-opacity duration-1000 ${i === slide ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-[#141414]/55" />
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #C9A84C 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="relative z-10">
        <div className="mb-6 inline-block rounded-full border border-gold/20 px-4 py-1.5 text-xs tracking-[0.3em] uppercase text-gold">
          Luxury Fragrance House
        </div>
        <h1 className="font-[family-name:var(--font-playfair)] mb-6 text-5xl sm:text-7xl lg:text-8xl font-bold leading-tight">
          <span className="gold-text">EXC</span>
          <br />
          <span className="text-[#F5F0E8]">Perfumes</span>
        </h1>
        <p className="mx-auto mb-10 max-w-xl text-base sm:text-lg text-[#8A8578] leading-relaxed">
          Discover our curated collection of exquisite fragrances, crafted for those who appreciate the art of fine perfumery. Every bottle tells a story of elegance and sophistication.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={() => navigate('products')}
            className="gold-gradient text-black font-semibold px-8 py-6 text-sm tracking-[0.2em] uppercase hover:opacity-90 transition-opacity"
          >
            Explore Collection
          </Button>
        </div>
      </div>
    </section>
  )
}

export default Hero
