'use client'

import { useEffect, useState } from 'react'

const LAUNCH_AT = new Date('2026-12-01T12:00:00')

function getTimeLeft() {
  const diff = LAUNCH_AT.getTime() - Date.now()
  if (diff <= 0) return null
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

const pad = (n: number) => String(n).padStart(2, '0')

export default function LaunchCountdown() {
  const [left, setLeft] = useState<ReturnType<typeof getTimeLeft>>(getTimeLeft)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const id = setInterval(() => setLeft(getTimeLeft()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!left) return
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [!!left])

  if (!mounted || !left) return null

  const units = [
    { value: left.days, label: 'Days' },
    { value: left.hours, label: 'Hours' },
    { value: left.minutes, label: 'Minutes' },
    { value: left.seconds, label: 'Seconds' },
  ]

  return (
    <div
      className="fixed inset-0 z-[9999] flex cursor-default select-none flex-col items-center justify-center bg-black/80 px-4"
      onClick={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => e.preventDefault()}
      role="dialog"
      aria-modal="true"
      aria-label="Launching soon"
    >
      <div className="mb-6 rounded-full border border-white/30 px-6 py-2 text-sm tracking-[0.4em] uppercase text-white/85 sm:text-lg">
        We&apos;re launching soon
      </div>
      <h1 className="font-[family-name:var(--font-playfair)] mb-3 text-center text-6xl font-bold text-white sm:text-8xl lg:text-9xl">
        EXC Perfumes
      </h1>
      <p className="mb-12 text-center text-base text-white/75 sm:text-xl lg:text-2xl">
        Going live on <span className="text-white">1 December 2026, 12:00 PM</span>
      </p>
      <div className="flex items-start justify-center gap-4 sm:gap-8">
        {units.map((u) => (
          <div key={u.label} className="flex flex-col items-center">
            <span className="font-[family-name:var(--font-playfair)] min-w-[80px] text-center text-6xl font-bold tabular-nums text-white sm:min-w-[140px] sm:text-8xl lg:min-w-[180px] lg:text-9xl">
              {u.label === 'Days' ? u.value : pad(u.value)}
            </span>
            <span className="mt-2 text-xs tracking-[0.3em] uppercase text-white/60 sm:mt-3 sm:text-sm">
              {u.label}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-14 text-center text-sm text-white/45 sm:text-lg">
        Stay tuned — something elegant is on the way.
      </p>
    </div>
  )
}
