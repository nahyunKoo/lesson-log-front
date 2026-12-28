import { useEffect, useRef, useState } from 'react'

const COUNT_MS = 600

export function useCountTo(value: number): number {
  const [shown, setShown] = useState(value)
  const shownRef = useRef(value)

  useEffect(() => {
    const from = shownRef.current
    if (from === value) return
    const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches
    const startedAt = performance.now()
    let frameId = 0

    const count = (time: number) => {
      const progress = isStill ? 1 : Math.max(0, Math.min(1, (time - startedAt) / COUNT_MS))
      shownRef.current = Math.round(from + (value - from) * progress)
      setShown(shownRef.current)
      if (progress < 1) frameId = requestAnimationFrame(count)
    }
    frameId = requestAnimationFrame(count)
    return () => cancelAnimationFrame(frameId)
  }, [value])

  return shown
}
