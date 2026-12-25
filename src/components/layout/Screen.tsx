import type { ReactNode } from 'react'

export type ScreenBottomSpacing = 'tabs' | 'bar' | 'none'

interface ScreenProps {
  children: ReactNode
  /** 하단에 떠 있는 FloatingNav("tabs")나 BottomBar("bar")에 본문이 가리지 않게
   *  --spacing-lg-bottom-safe 만큼 아래 여백을 확보한다. 없으면 "none". */
  bottom?: ScreenBottomSpacing
}

interface BlobConfig {
  size: number
  color: string
  blur: number
  duration: number
  keyframe: 'drift1' | 'drift2' | 'drift3'
  left?: number
  right?: number
  top?: number
  bottom?: number
}

// design-spec.md 2-6: 화면 공통 배경 색 덩어리 3개. pointer-events 없음.
const BLOBS: BlobConfig[] = [
  { size: 300, color: 'rgba(178,152,231,.32)', blur: 18, duration: 18, keyframe: 'drift1', left: -90, top: 120 },
  { size: 320, color: 'rgba(245,184,213,.36)', blur: 20, duration: 22, keyframe: 'drift2', right: -120, top: -40 },
  { size: 280, color: 'rgba(248,201,168,.32)', blur: 22, duration: 20, keyframe: 'drift3', right: -60, bottom: 80 },
]

const BOTTOM_SPACING_CLASS: Record<ScreenBottomSpacing, string> = {
  tabs: 'pb-lg-bottom-safe',
  bar: 'pb-lg-bottom-safe',
  none: '',
}

function Screen({ children, bottom = 'none' }: ScreenProps) {
  return (
    <div className="relative min-h-screen" style={{ background: 'var(--lg-bg-gradient)' }}>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {BLOBS.map((blob, index) => (
          <div
            key={index}
            className="blob absolute rounded-full"
            style={{
              width: blob.size,
              height: blob.size,
              left: blob.left,
              right: blob.right,
              top: blob.top,
              bottom: blob.bottom,
              background: `radial-gradient(circle, ${blob.color}, transparent 68%)`,
              filter: `blur(${blob.blur}px)`,
              animation: `${blob.keyframe} ${blob.duration}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>
      <div className={`relative z-10 px-lg-screen-x ${BOTTOM_SPACING_CLASS[bottom]}`}>{children}</div>
    </div>
  )
}

export default Screen
