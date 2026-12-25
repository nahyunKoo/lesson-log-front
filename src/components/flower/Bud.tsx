import { useId } from 'react'
import type { GroupColor } from '../../types/group'
import {
  FADED_LEAF_GRADIENT,
  FADED_PALETTE,
  FADED_STEM_COLOR,
  LEAF_GRADIENT,
  STEM_COLOR,
  getFlowerPalette,
} from './palette'

interface BudProps {
  color: GroupColor
  size?: number
  // design-spec.md 부록 A-3: 놓친 일지는 고정된 회보라색, 흔들리지 않고
  // 살짝 기울어진 '바랜 봉오리'. `color`는 이때 무시된다.
  faded?: boolean
  animate?: boolean
}

// design-spec.md 부록 A-2 · A-3 — 수업 끝났지만 일지 전 / 놓친 일지.
function Bud({ color, size = 40, faded = false, animate = true }: BudProps) {
  const palette = faded ? FADED_PALETTE : getFlowerPalette(color)
  const leafGradient = faded ? FADED_LEAF_GRADIENT : LEAF_GRADIENT
  const stemColor = faded ? FADED_STEM_COLOR : STEM_COLOR
  const shouldAnimate = !faded && animate
  const rotation = faded ? -8 : 0

  const filterId = useId()
  const budGradientId = useId()
  const leafGradientId = useId()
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
              seed={7}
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
        <linearGradient id={budGradientId} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={palette.tint} />
          <stop offset="1" stopColor={palette.base} />
        </linearGradient>
        <linearGradient id={leafGradientId} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={leafGradient.tint} />
          <stop offset="1" stopColor={leafGradient.base} />
        </linearGradient>
      </defs>
      <g className={shouldAnimate ? 'sway' : undefined} style={{ transformOrigin: '20px 37px' }}>
        <g transform={`rotate(${rotation} 20 37)`}>
          <path
            d="M20.3 37 C19.6 33 20.6 29.4 20 25.6 C19.8 24.4 20 23.6 20.2 22.6"
            stroke={stemColor}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <g filter={filterRef}>
            <path
              d="M20.1 31.6 C17.6 31.6 14.6 30.4 13.2 27.6 C12.6 26.4 12.6 25.4 12.8 24.6 C15.6 24.8 18 26.2 19.3 28.4 C19.8 29.4 20.1 30.4 20.1 31.6Z"
              fill={`url(#${leafGradientId})`}
            />
            <path
              d="M20.4 23.6 C16.4 23.8 13.6 20.6 13.4 16.6 C13.2 12.4 15.6 9.2 18.4 7.4 C19.2 6.9 19.9 6.6 20.6 6.5 C22.4 8.2 25.8 11.2 26.6 15.4 C27.4 19.6 24.6 23.4 20.4 23.6Z"
              fill={`url(#${budGradientId})`}
            />
            <path
              d="M20.4 23.6 C24.4 23.2 26.9 19.8 26.6 15.4 C26 11.9 23.8 9.4 21.9 7.7 C23.3 11.4 23.9 15.9 22.4 19.6 C21.9 21.1 21.2 22.5 20.4 23.6Z"
              fill={palette.shade}
              opacity=".55"
            />
            <path
              d="M14.6 19.9 C16.2 22.3 18.4 23.7 20.4 23.6 C22.6 23.5 24.6 22.1 25.9 19.9 C24.2 21 22.6 21.3 21.4 20.4 C20.9 21.4 19.8 21.6 18.9 20.9 C17.6 21.4 15.9 21.1 14.6 19.9Z"
              fill={`url(#${leafGradientId})`}
            />
          </g>
          <path
            d="M20.4 23.6 C16.4 23.8 13.6 20.6 13.4 16.6 C13.2 12.4 15.6 9.2 18.4 7.4 C19.2 6.9 19.9 6.6 20.6 6.5 C22.4 8.2 25.8 11.2 26.6 15.4 C27.4 19.6 24.6 23.4 20.4 23.6Z"
            fill="none"
            stroke={palette.line}
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path
            d="M20.6 7.2 C19.4 10.8 19.2 15.4 20.6 19.6"
            stroke={palette.line}
            strokeWidth=".5"
            strokeLinecap="round"
            fill="none"
            opacity=".5"
          />
        </g>
      </g>
    </svg>
  )
}

export default Bud
