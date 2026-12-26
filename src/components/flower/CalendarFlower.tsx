import { useId } from 'react'
import type { GroupColor } from '../../types/group'
import { CAL_HIGHLIGHTS, CAL_PETALS, swirlBlades } from './calendarFlowerGeometry'
import { getFlowerPalette } from './palette'

interface CalendarFlowerProps {
  colors: GroupColor[]
  size?: number
  justBloomed?: boolean
}

// design-spec.md 부록 A-5 · 부록 B — 그날 작성 완료된 일지들의 반 색을
// 모은 캘린더 꽃. 1개면 단색 그라데이션, 2개 이상이면 소용돌이 섞기.
function CalendarFlower({ colors, size = 28, justBloomed = false }: CalendarFlowerProps) {
  const filterId = useId()
  const blurId = useId()
  const maskId = useId()
  const depthId = useId()
  const glowId = useId()
  const singleGradientId = useId()

  if (colors.length === 0) return null

  const showTexture = size > 30
  const filterRef = showTexture ? `url(#${filterId})` : undefined
  const isSingle = colors.length === 1
  const resolvedBaseColors = colors.map((color) => getFlowerPalette(color).base)
  const blades = isSingle ? [] : swirlBlades(resolvedBaseColors)
  const singlePalette = getFlowerPalette(colors[0])

  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      style={{ overflow: 'visible' }}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={maskId}>
          {CAL_PETALS.map((petal) => (
            <path key={petal.rot} d={petal.d} transform={`rotate(${petal.rot} 20 20)`} />
          ))}
        </clipPath>
        {showTexture && (
          <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={1.1}
              numOctaves={2}
              seed={17}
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
        {!isSingle && (
          <filter id={blurId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={size <= 30 ? 1.4 : 1.7} />
          </filter>
        )}
        {isSingle && (
          <linearGradient
            id={singleGradientId}
            gradientUnits="userSpaceOnUse"
            x1="8"
            y1="6"
            x2="32"
            y2="34"
          >
            <stop offset="0" stopColor={singlePalette.base} />
            <stop offset="1" stopColor={singlePalette.shade} />
          </linearGradient>
        )}
        <radialGradient id={depthId} gradientUnits="userSpaceOnUse" cx="20" cy="20" r="16">
          <stop offset="0.45" stopColor="#5a4a6a" stopOpacity="0" />
          <stop offset="1" stopColor="#5a4a6a" stopOpacity="0.12" />
        </radialGradient>
        <radialGradient id={glowId} gradientUnits="userSpaceOnUse" cx="20" cy="20" r="9">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="0.4" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className={justBloomed ? 'bloomIn' : undefined} style={{ transformOrigin: '20px 20px' }}>
        <g transform="rotate(18 20 20)">
          <g clipPath={`url(#${maskId})`}>
            <g filter={filterRef}>
              <rect
                width="40"
                height="40"
                fill={isSingle ? `url(#${singleGradientId})` : resolvedBaseColors[0]}
              />
              {!isSingle && (
                <g filter={`url(#${blurId})`}>
                  {blades.map((blade) => (
                    <path key={blade.d} d={blade.d} fill={blade.fill} />
                  ))}
                </g>
              )}
            </g>
            <rect width="40" height="40" fill={`url(#${depthId})`} />
          </g>
          {CAL_HIGHLIGHTS.map((highlight) => (
            <path
              key={highlight.rot}
              d={highlight.d}
              transform={`rotate(${highlight.rot} 20 20)`}
              stroke="#fff"
              strokeWidth=".9"
              strokeLinecap="round"
              fill="none"
              opacity=".2"
            />
          ))}
          <circle cx="20" cy="20" r="9" fill={`url(#${glowId})`} />
        </g>
      </g>
    </svg>
  )
}

export default CalendarFlower
