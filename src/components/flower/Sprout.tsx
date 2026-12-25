import { useId } from 'react'
import type { GroupColor } from '../../types/group'
import { getFlowerPalette } from './palette'

interface SproutProps {
  color: GroupColor
  size?: number
  animate?: boolean
}

// design-spec.md 부록 A-1 — 수업 전.
function Sprout({ color, size = 40, animate = true }: SproutProps) {
  const palette = getFlowerPalette(color)
  const filterId = useId()
  const gradientId = useId()
  // 30px 이하 작은 꽃에서는 질감(feTurbulence) 필터를 빼 성능/또렷함을 챙김.
  const showTexture = size > 30
  const filterRef = showTexture ? `url(#${filterId})` : undefined

  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <defs>
        {showTexture && (
          <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={1.1}
              numOctaves={2}
              seed={3}
              result="n"
            />
            <feColorMatrix
              in="n"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.35 1.15"
              result="a"
            />
            <feComposite in="SourceGraphic" in2="a" operator="in" />
          </filter>
        )}
        <linearGradient id={gradientId} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={palette.tint} />
          <stop offset="1" stopColor={palette.base} />
        </linearGradient>
      </defs>
      <g className={animate ? 'sway' : undefined} style={{ transformOrigin: '20px 36px' }}>
        <path
          d="M19.6 36.4 C20.4 32.2 19.2 27.6 20.3 23.1 C20.6 21.6 20.4 20.6 20.1 19.4"
          stroke="#7fb57c"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <g filter={filterRef}>
          <path
            d="M19.9 22.6 C17.6 22.9 13.4 22.4 10.9 19.6 C8.9 17.4 8.6 14.3 8.9 12.4 C12.6 12.2 16.4 13.6 18.4 16.4 C19.6 18.1 20.1 20.4 19.9 22.6Z"
            fill={`url(#${gradientId})`}
          />
          <path
            d="M19.9 22.6 C16.4 22.2 13 20.6 11.2 18.1 C14.8 18.9 17.7 20.3 19.9 22.6Z"
            fill={palette.shade}
            opacity=".55"
          />
          <path
            d="M20.4 19.8 C22.2 19.9 26.4 18.6 28.6 15.6 C30.2 13.4 30.6 10.6 30.2 8.8 C26.9 9 23.6 10.6 21.9 13.3 C20.8 15.1 20.3 17.6 20.4 19.8Z"
            fill={`url(#${gradientId})`}
          />
          <path
            d="M20.4 19.8 C23.6 18.9 26.6 16.8 28.2 14.1 C25.3 15.6 22.6 17.5 20.4 19.8Z"
            fill={palette.shade}
            opacity=".55"
          />
        </g>
        <path
          d="M19.9 22.6 C17.6 22.9 13.4 22.4 10.9 19.6 C8.9 17.4 8.6 14.3 8.9 12.4 C12.6 12.2 16.4 13.6 18.4 16.4 C19.6 18.1 20.1 20.4 19.9 22.6Z"
          fill="none"
          stroke={palette.line}
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M20.4 19.8 C22.2 19.9 26.4 18.6 28.6 15.6 C30.2 13.4 30.6 10.6 30.2 8.8 C26.9 9 23.6 10.6 21.9 13.3 C20.8 15.1 20.3 17.6 20.4 19.8Z"
          fill="none"
          stroke={palette.line}
          strokeWidth=".9"
          strokeLinejoin="round"
        />
        <path
          d="M18.6 21.4 C15.6 19.6 13 17.2 11.6 14.6"
          stroke={palette.line}
          strokeWidth=".5"
          strokeLinecap="round"
          fill="none"
          opacity=".5"
        />
      </g>
    </svg>
  )
}

export default Sprout
