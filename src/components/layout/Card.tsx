import type { CSSProperties, ReactNode } from 'react'

export type CardSize = 'sm' | 'md' | 'lg'

// design-spec.md 2-7 "카드 크기 3종": 안쪽 여백 · 모서리 · 칸 사이 간격.
const SIZE_CLASS: Record<CardSize, string> = {
  sm: 'rounded-lg-sm p-3.5 gap-2.5', // 14px 안쪽 여백, 20px 모서리, 10px 간격
  md: 'rounded-lg-md p-[18px] gap-4', // 18px 안쪽 여백, 24px 모서리, 16px 간격
  lg: 'rounded-lg-lg p-5 gap-3.5', // 20px 안쪽 여백, 30px 모서리, 14px 간격
}

interface CardProps {
  size: CardSize
  /** lg 크기인데 안쪽 간격만 16px로 더 넓게 쓰는 "작성 전 카드" 전용 예외. */
  looseGap?: boolean
  /** 오늘 카드 오른쪽 위 모서리 그라데이션(.orb)에 쓸, 이미 완성된 CSS background 값. */
  orb?: string
  className?: string
  style?: CSSProperties
  children: ReactNode
}

// design-spec.md 2-3/5-0: 모든 카드가 쓰는 글라스 카드 껍데기.
function Card({ size, looseGap = false, orb, className = '', style, children }: CardProps) {
  return (
    <div
      className={`lg-card relative flex flex-col overflow-hidden ${SIZE_CLASS[size]} ${
        looseGap ? '!gap-4' : ''
      } ${className}`}
      style={style}
    >
      {orb && (
        <div
          aria-hidden
          className="orb pointer-events-none absolute -right-10 -top-[50px] h-[150px] w-[150px] rounded-full"
          style={{ background: orb, filter: 'blur(10px)' }}
        />
      )}
      {children}
    </div>
  )
}

export default Card
