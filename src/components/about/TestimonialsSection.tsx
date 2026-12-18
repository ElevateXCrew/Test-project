'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react'

interface Testimonial {
  id: number
  name: string
  subtitle: string
  review: string
  images: string[]
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: 'Joe Charlescraft',
    subtitle: 'Frequent Visitor',
    review:
      'Absolutely amazing fragrances! The scent lasts all day, and the packaging feels truly luxurious. Highly recommended!',
    images: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=500&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=500&fit=crop&crop=face',
    ],
  },
  {
    id: 2,
    name: 'Sophia Laurent',
    subtitle: 'Style Enthusiast',
    review:
      'EXC Perfumes exceeded my expectations. Every fragrance feels unique, elegant, and perfect for any occasion.',
    images: [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=500&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=500&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=500&fit=crop&crop=face',
    ],
  },
  {
    id: 3,
    name: 'Marcus Chen',
    subtitle: 'Trendsetter',
    review:
      'I finally found my signature scent. The quality is exceptional, and I receive compliments every time I wear it.',
    images: [
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=500&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=500&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=500&fit=crop&crop=face',
    ],
  },
  {
    id: 4,
    name: 'Amara Okafor',
    subtitle: 'Fashion Forward',
    review:
      'From the beautiful bottle design to the long-lasting fragrance, everything about EXC Perfumes speaks luxury.',
    images: [
      'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&h=500&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400&h=500&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=500&fit=crop&crop=face',
    ],
  },
  {
    id: 5,
    name: 'Elijah Westwood',
    subtitle: 'Loyal Customer',
    review:
      'A perfect blend of elegance and sophistication.Premium quality at its finest. The fragrance stays fresh for hours and leaves a lasting impression.',
    images: [
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=400&h=500&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=500&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=400&h=500&fit=crop&crop=face',
    ],
  },
]

// ── Variants ──────────────────────────────────────────────────

const contentVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 80 : -80,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -80 : 80,
    opacity: 0,
  }),
}

const imageStackVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 60 : -60,
    opacity: 0,
    scale: 0.9,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -60 : 60,
    opacity: 0,
    scale: 0.9,
  }),
}

// ── Component ─────────────────────────────────────────────────

export default function TestimonialsSection() {
  const [[current, direction], setCurrent] = useState([0, 0])

  const testimonial = testimonials[current]

  const paginate = useCallback(
    (newDirection: number) => {
      setCurrent((prev) => {
        const nextIndex =
          (prev[0] + newDirection + testimonials.length) % testimonials.length
        return [nextIndex, newDirection]
      })
    },
    []
  )

  return (
    <section className="w-full bg-[#0A0A0A] px-6 pt-0 pb-12 md:px-16 lg:px-24">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14 text-center"
        >
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-gold">
            Testimonials
          </p>
          <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-bold gold-text md:text-4xl">
            Happy Clients
          </h2>
        </motion.div>

        {/* Main Content Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="overflow-hidden rounded-2xl bg-[#141414] shadow-[0_0_30px_rgba(201,168,76,0.04)]"
        >
          <div className="flex flex-col md:flex-row">
            {/* ── Left: Stacked Overlapping Images ────────── */}
            <div className="relative flex flex-1 items-center justify-center py-14 md:py-0 md:px-12 lg:px-16">
              {/* Decorative subtle circle bg */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03]">
                <div className="h-80 w-80 rounded-full bg-gold" />
              </div>

              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={testimonial.id}
                  custom={direction}
                  variants={imageStackVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className="relative flex items-center justify-center"
                  style={{ width: 260, height: 300 }}
                >
                  {/* Back image (offset left-up) */}
                  <div className="absolute left-2 top-2 h-52 w-44 overflow-hidden rounded-2xl shadow-md ring-1 ring-gold/10 transition-transform duration-500">
                    <img
                      src={testimonial.images[2]}
                      alt={`${testimonial.name} photo 3`}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Middle image (offset right-up) */}
                  <div className="absolute right-2 top-6 h-52 w-44 overflow-hidden rounded-2xl shadow-lg ring-1 ring-gold/10 transition-transform duration-500">
                    <img
                      src={testimonial.images[1]}
                      alt={`${testimonial.name} photo 2`}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Front image (centered, largest) */}
                  <div className="relative z-10 h-56 w-48 overflow-hidden rounded-2xl shadow-xl ring-1 ring-gold/20">
                    <img
                      src={testimonial.images[0]}
                      alt={`${testimonial.name} photo 1`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* ── Right: Profile & Review ─────────────────── */}
            <div className="flex flex-1 flex-col justify-center px-8 py-10 md:px-12 md:py-14 lg:px-16">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={testimonial.id}
                  custom={direction}
                  variants={contentVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  {/* Quote Icon */}
                  <Quote className="mb-5 size-8 text-gold/25" />

                  {/* Review Text */}
                  <p className="mb-8 text-base leading-relaxed text-[#8A8578] md:text-lg md:leading-[1.8]">
                    &ldquo;{testimonial.review}&rdquo;
                  </p>

                  {/* Profile */}
                  <div className="flex items-center gap-4">
                    {/* Small avatar */}
                    <div className="h-12 w-12 overflow-hidden rounded-full shadow-md ring-2 ring-[#0A0A0A]">
                      <img
                        src={testimonial.images[0]}
                        alt={testimonial.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-[#F5F0E8]">
                        {testimonial.name}
                      </h4>
                      <p className="text-sm text-[#8A8578]">
                        {testimonial.subtitle}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Navigation Arrows */}
              <div className="mt-10 flex items-center gap-3">
                <button
                  onClick={() => paginate(-1)}
                  aria-label="Previous testimonial"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/20 bg-[#1E1E1E] text-[#8A8578] shadow-sm transition-all duration-200 hover:border-gold/40 hover:bg-gold hover:text-black hover:shadow-md active:scale-95"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  onClick={() => paginate(1)}
                  aria-label="Next testimonial"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/20 bg-[#1E1E1E] text-[#8A8578] shadow-sm transition-all duration-200 hover:border-gold/40 hover:bg-gold hover:text-black hover:shadow-md active:scale-95"
                >
                  <ChevronRight className="size-5" />
                </button>

                {/* Dot indicators */}
                <div className="ml-4 flex items-center gap-2">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      onClick={() =>
                        setCurrent([index, index > current ? 1 : -1])
                      }
                      aria-label={`Go to testimonial ${index + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        index === current
                          ? 'w-6 bg-gold'
                          : 'w-2 bg-[#8A8578]/30 hover:bg-[#8A8578]/50'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
