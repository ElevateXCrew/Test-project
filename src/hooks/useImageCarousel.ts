'use client'

import { useEffect, useState } from 'react'

export function useImageCarousel(images: (string | undefined | null)[] | undefined, intervalMs = 2500) {
  const list = (images || []).filter(Boolean) as string[]
  const [index, setIndex] = useState(0)

  useEffect(() => {
    setIndex(0)
    if (list.length <= 1) return
    const id = setInterval(() => {
      setIndex(i => (i + 1) % list.length)
    }, intervalMs)
    return () => clearInterval(id)
  }, [list.join('|'), list.length, intervalMs])

  const safeIndex = list.length ? index % list.length : 0
  return { images: list, current: list[safeIndex] || null, index: safeIndex }
}
