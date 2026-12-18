'use client'

import { useStore } from '@/store/useStore'
import { motion } from 'framer-motion'

const LuxuryFeatures = () => {
  const { navigate } = useStore()
  const leftFeatures = [
    {
      title: "Exclusivity Redefined",
      desc: "From the initial conception to the final presentation, every creation redefines exclusivity in the world of luxury fragrances."
    },
    {
      title: "Limited Edition Luxury",
      desc: "The fragrance unfolds like a symphony on the skin, with top notes dancing in harmony with heart notes, and base notes lingering sensuously."
    },
    {
      title: "Time-Honored",
      desc: "Exclusivity is the hallmark of our finest creations and Limited in production."
    }
  ]

  const rightFeatures = [
    {
      title: "Artisanal Elegance",
      desc: "The creation transcends the ordinary, embodying artisanal elegance at its zenith."
    },
    {
      title: "Rare and Exquisite",
      desc: "Craftsmanship meets rarity in the formulation of this scent, infused with some of the world's most exclusive and precious ingredients."
    },
    {
      title: "Time-Honored",
      desc: "The creation process involves time-honored techniques passed down through generations."
    }
  ]

  return (
    <section className="relative bg-[#0A0A0A] py-16 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.5 }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <h2 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold gold-text mb-3">The Art of Perfumery</h2>
        </motion.div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-6 lg:gap-0">

          {/* Left Features */}
          <div className="flex flex-col gap-10 order-2 lg:order-1">
            {leftFeatures.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -80 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.5 }}
                transition={{ duration: 0.5, delay: i * 0.2 }}
                className="flex items-center gap-0"
              >
                <div className="flex flex-col items-end pr-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-[family-name:var(--font-playfair)] text-xl sm:text-2xl font-bold gold-text text-right whitespace-nowrap">
                      {f.title}
                    </h3>
                    <span className="flex-shrink-0 w-2.5 h-2.5 rotate-45 bg-gold" />
                  </div>
                  <p className="text-sm sm:text-base text-[#8A8578] leading-relaxed text-right max-w-xs">
                    {f.desc}
                  </p>
                </div>
                <div className="hidden lg:block flex-1 border-t-2 border-dotted border-gold/30 min-w-[60px]" />
              </motion.div>
            ))}
          </div>

          {/* Center Image */}
          <div className="flex flex-col items-center order-1 lg:order-2 lg:mx-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.5 }}
              transition={{ duration: 0.6 }}
              className="relative p-3 rounded-2xl border border-gold/20 bg-[#0E0E0E]"
            >
              <div className="relative w-[280px] sm:w-[320px] h-[360px] sm:h-[400px] overflow-hidden rounded-xl bg-[#141414]">
                <img
                  src="/perfume-2.webp"
                  alt="Luxury Fragrance"
                  width={640}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
            </motion.div>
            <div className="mt-8 flex flex-col items-center gap-4">
              <button onClick={() => navigate('products')} className="px-8 py-3 rounded-full border border-gold/30 text-gold text-sm tracking-[0.15em] uppercase font-semibold hover:bg-gold/10 transition-colors">
                  Explore Luxury
                </button>
              <div className="flex items-center gap-3 w-48">
                <div className="flex-1 h-[2px] bg-gold/40 rounded" />
                <div className="w-2 h-2 rotate-45 bg-gold" />
                <div className="flex-1 h-[2px] bg-gold/10 rounded" />
              </div>
            </div>
          </div>

          {/* Right Features */}
          <div className="flex flex-col gap-10 order-3">
            {rightFeatures.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 80 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.5 }}
                transition={{ duration: 0.5, delay: i * 0.2 }}
                className="flex items-center gap-0"
              >
                <div className="hidden lg:block flex-1 border-t-2 border-dotted border-gold/30 min-w-[60px]" />
                <div className="flex flex-col items-start pl-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="flex-shrink-0 w-2.5 h-2.5 rotate-45 bg-gold" />
                    <h3 className="font-[family-name:var(--font-playfair)] text-xl sm:text-2xl font-bold gold-text text-left whitespace-nowrap">
                      {f.title}
                    </h3>
                  </div>
                  <p className="text-sm sm:text-base text-[#8A8578] leading-relaxed text-left max-w-xs">
                    {f.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </section>
  )
}

export default LuxuryFeatures
