import { useEffect, useRef, useState } from 'react'

import { createSplashScene, SCENE_SECONDS } from './splashScene'

const PIXEL_SIZE = 3
const FADE_MS = 800

type Phase = 'playing' | 'leaving' | 'done'

export function SplashScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState<Phase>(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'playing',
  )
  const isShown = phase !== 'done'

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!isShown || !canvas || !context) return

    const size = {
      width: Math.ceil(canvas.clientWidth / PIXEL_SIZE),
      height: Math.ceil(canvas.clientHeight / PIXEL_SIZE),
    }
    Object.assign(canvas, size)
    const drawScene = createSplashScene(size)
    let startedAt: number | null = null
    let frameId = 0

    const animate = (time: number) => {
      startedAt ??= time
      const seconds = (time - startedAt) / 1000
      drawScene(context, seconds)
      if (seconds > SCENE_SECONDS) setPhase('leaving')
      frameId = requestAnimationFrame(animate)
    }
    frameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameId)
  }, [isShown])

  useEffect(() => {
    if (phase !== 'leaving') return
    const timer = window.setTimeout(() => setPhase('done'), FADE_MS)
    return () => window.clearTimeout(timer)
  }, [phase])

  if (!isShown) return null

  return (
    <button
      type="button"
      aria-label="Lesson Log 시작 화면 건너뛰기"
      onClick={() => setPhase('leaving')}
      style={{ transitionDuration: `${FADE_MS}ms` }}
      className={`fixed inset-y-0 left-1/2 z-50 w-full max-w-[480px] -translate-x-1/2 bg-white transition-opacity ease-in-out ${
        phase === 'leaving' ? 'pointer-events-none opacity-0' : ''
      }`}
    >
      <canvas ref={canvasRef} className="block h-full w-full [image-rendering:pixelated]" />
    </button>
  )
}
