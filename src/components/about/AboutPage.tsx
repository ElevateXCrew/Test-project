'use client'

import { useRef } from 'react'
import { useStore } from '@/store/useStore'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ChevronRight, Leaf, Diamond, Heart, Sparkles } from 'lucide-react'
import TestimonialsSection from './TestimonialsSection'

const OurStory = () => {
  const { navigate } = useStore()
  const sectionRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const imageY = useTransform(scrollYProgress, [0, 0.5, 1], [150, 0, -100])
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.6, 1, 0.85])
  const imageOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0])
  return (
    <section ref={sectionRef} className="relative bg-[#0A0A0A] overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-[#C9A84C]/10 via-[#C9A84C]/5 to-transparent blur-[120px] pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-12 py-16 lg:py-24">
        {/* Top Content */}
        <div className="flex flex-col lg:flex-row items-center gap-12 mb-16">
          <div className="flex-1">
            <p className="text-gold text-sm font-medium tracking-[0.3em] uppercase mb-4">Our Story</p>
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-6">
              <span className="gold-text">Crafting Memories,</span>
              <br />
              <span className="gold-text">One Scent at a Time</span>
            </h2>
            <p className="text-[#8A8578] text-base sm:text-lg leading-relaxed mb-6">
              At EXC Perfumes, we believe that every scent tells a story. Born from a passion for the art of perfumery, our creators blend the finest ingredients from around the world to evoke emotions, inspire confidence, and leave a lasting impression.
            </p>
            <p className="font-[family-name:var(--font-playfair)] italic text-gold text-lg mb-8">
              Timeless. Elegant. Unforgettable.
            </p>
            <button
              onClick={() => navigate('products')}
              className="flex items-center gap-3 px-6 py-3 w-fit border border-gold/30 text-gold text-sm tracking-wider uppercase font-semibold hover:bg-gold/10 transition-colors"
            >
              Discover Our Journey
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-[1.2] flex justify-center overflow-hidden">
            <motion.img
              src="/story.webp"
              alt="Our Story"
              className="w-full h-auto object-contain"
              style={{ y: imageY, scale: imageScale, opacity: imageOpacity }}
            />
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 border border-gold/20">
          {[
            {
              icon: <Leaf className="h-8 w-8 text-gold" />,
              title: 'Finest Ingredients',
              desc: 'Sourced from the world\'s best regions for exceptional quality and purity.',
            },
            {
              icon: <Sparkles className="h-8 w-8 text-gold" />,
              title: 'Expert Craftsmanship',
              desc: 'Blending tradition and innovation to create timeless fragrances.',
            },
            {
              icon: <Diamond className="h-8 w-8 text-gold" />,
              title: 'Timeless Elegance',
              desc: 'Designed for those who appreciate luxury in every detail.',
            },
            {
              icon: <Heart className="h-8 w-8 text-gold" />,
              title: 'Made with Passion',
              desc: 'Every bottle is a reflection of our love for the art of perfumery.',
            },
          ].map((feature, i) => (
            <div
              key={i}
              className={`p-8 flex flex-col items-center text-center ${
                i < 3 ? 'border-b sm:border-b-0 sm:border-r border-gold/20' : ''
              }`}
            >
              <div className="mb-4">{feature.icon}</div>
              <h3 className="font-[family-name:var(--font-playfair)] text-gold font-semibold mb-2 uppercase tracking-wider text-sm">
                {feature.title}
              </h3>
              <p className="text-[#8A8578] text-sm leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const AboutPage = () => {
  const { navigate } = useStore()
  const heroRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const bottleRotate = useTransform(scrollYProgress, [0, 0.25], [10, -15])

  return (
    <>
      <section ref={heroRef} className="relative bg-[#0A0A0A] min-h-screen overflow-hidden flex items-center">

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 lg:px-12 py-12">
        <div className="relative flex flex-col lg:flex-row items-center lg:items-start gap-12 lg:gap-0">

          {/* Left Content */}
          <div className="w-full lg:w-[42%] flex flex-col justify-center lg:pr-8">
            <h1 className="font-[family-name:var(--font-playfair)] text-[2.5rem] sm:text-[3.2rem] lg:text-[3.8rem] xl:text-[4.2rem] font-bold leading-[1.1] mb-6">
              <span className="text-[#F5F0E8]">Luxury in Every </span>
              <span className="gold-text">Drop  </span>
              <span className="text-[#F5F0E8]">Perfected</span>
            </h1>

            <p className="text-[#8A8578] text-sm sm:text-base leading-relaxed mb-8 max-w-md">
              Uncover the secrets of our timeless designs, where the exquisite marriage of form and fragrance elevates each bottle into a work of art.
            </p>

            <button
              onClick={() => navigate('products')}
              className="flex items-center gap-3 px-5 py-2.5 w-fit rounded-full border border-gold/30 text-gold text-sm tracking-wider uppercase font-semibold hover:bg-gold/10 transition-colors mb-10"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold text-black flex-shrink-0">
                <ChevronRight className="h-4 w-4" />
              </span>
              View All Products
            </button>

            {/* Expert Avatars + Crown */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                  {['client-1', 'client-2', 'client-3'].map((client) => (
                    <img
                      key={client}
                      src={`/${client}.webp`}
                      alt={client}
                      className="h-9 w-9 rounded-full border-2 border-[#0A0A0A] object-cover"
                    />
                  ))}
                </div>
                <div>
                  <p className="text-[#F5F0E8] font-semibold text-base">100<span className="gold-text">+</span></p>
                  <p className="text-[#8A8578] text-[10px] leading-tight">Expert who are always working for you</p>
                </div>
              </div>
            </div>
          </div>

          {/* Center - Bottle Image */}
          <div className="w-full lg:w-[35%] flex justify-center lg:justify-center relative -mt-8 lg:-mt-16 -ml-8 lg:-ml-8">
            <div className="relative w-[300px] sm:w-[380px] lg:w-[420px] xl:w-[480px]">
              <motion.img
                src="/about.webp"
                alt="Luxury Perfume"
                className="w-full h-auto object-contain cursor-pointer"
                style={{ rotate: bottleRotate }}
              />
            </div>
          </div>

          {/* Right - Stats */}
          <div className="w-full lg:w-[23%] flex flex-col justify-end items-end pb-16">
            <div className="flex flex-row lg:flex-col gap-6 lg:gap-8 justify-start lg:justify-center">
              {[
                { value: '100K+', label: 'Trusted Clients' },
                { value: '80K+', label: 'Luxury Perfume' },
                { value: '10Y+', label: 'Giving Best Service' },
              ].map((stat, i) => (
                <div key={i} className="text-left lg:text-right border-b lg:border-b-0 lg:border-l border-gold/15 pb-4 lg:pb-0 lg:pl-3 min-w-[100px]">
                  <p className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl lg:text-3xl xl:text-4xl font-bold gold-text leading-none mb-1">{stat.value}</p>
                  <p className="text-[#8A8578] text-[11px] sm:text-xs tracking-wider">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Center - Explore Luxury */}
        <div className="mt-12 flex flex-col items-center gap-3">
          <button onClick={() => navigate('products')} className="px-8 py-3 rounded-full border border-gold/30 text-gold text-sm tracking-[0.15em] uppercase font-semibold hover:bg-gold/10 transition-colors">
            Explore Luxury
          </button>
          <div className="flex items-center gap-3 w-52">
            <div className="flex-1 h-[2px] bg-gold/40 rounded" />
            <div className="w-2 h-2 rotate-45 bg-gold" />
            <div className="flex-1 h-[2px] bg-gold/10 rounded" />
          </div>
        </div>
      </div>
    </section>
    <OurStory />
    <TestimonialsSection />
    </>
  )
}

export default AboutPage
