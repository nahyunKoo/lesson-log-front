import { useId } from 'react'
import type { GroupColor } from '../../types/group'
import { BLOOM_PETALS, BLOOM_PETAL_SHADES } from './bloomGeometry'
import { getFlowerPalette, LEAF_GRADIENT, STAMEN_COLOR } from './palette'

interface BloomProps {
  color: GroupColor
  size?: number
  spin?: boolean
  justBloomed?: boolean
}

// design-spec.md 부록 A-4 — 일지 작성 완료. 꽃잎 6장 + 단색 수술.
function Bloom({ color, size = 40, spin = true, justBloomed = false }: BloomProps) {
  const palette = getFlowerPalette(color)
  const filterId = useId()
  const petalGradientId = useId()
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
              seed={11}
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
        <linearGradient id={petalGradientId} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={palette.tint} />
          <stop offset="1" stopColor={palette.base} />
        </linearGradient>
        <linearGradient id={leafGradientId} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={LEAF_GRADIENT.tint} />
          <stop offset="1" stopColor={LEAF_GRADIENT.base} />
        </linearGradient>
      </defs>

      <g className={justBloomed ? 'bloomIn' : undefined} style={{ transformOrigin: '20px 20px' }}>
        <path
          d="M20.2 38 C19.4 34.4 20.6 31 20 27.6"
          stroke="#7fb57c"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <g filter={filterRef}>
          <path
            d="M20.1 34.4 C22.6 34.4 25.8 33 27 30.2 C27.4 29.2 27.4 28.4 27.2 27.6 C24.4 27.9 21.9 29.4 20.8 31.6 C20.4 32.4 20.1 33.4 20.1 34.4Z"
            fill={`url(#${leafGradientId})`}
          />
        </g>

        <g style={{ transformOrigin: '20px 17px' }}>
          <g className={spin ? 'spin' : undefined} style={{ transformOrigin: '20px 17px' }}>
            <g filter={filterRef}>
              {BLOOM_PETALS.map((petal) => (
                <path
                  key={`petal-${petal.rot}`}
                  d={petal.d}
                  transform={`rotate(${petal.rot} 20 17)`}
                  fill={`url(#${petalGradientId})`}
                />
              ))}
              {BLOOM_PETAL_SHADES.map((shade) => (
                <path
                  key={`shade-${shade.rot}`}
                  d={shade.d}
                  transform={`rotate(${shade.rot} 20 17)`}
                  fill={palette.shade}
                  opacity=".5"
                />
              ))}
            </g>
            {BLOOM_PETALS.map((petal) => (
              <path
                key={`outline-${petal.rot}`}
                d={petal.d}
                transform={`rotate(${petal.rot} 20 17)`}
                fill="none"
                stroke={palette.line}
                strokeWidth=".85"
                strokeLinejoin="round"
              />
            ))}
            <g filter={filterRef}>
              <path
                d="M16.1 17.2 C16 14.9 17.8 13.2 20.1 13.3 C22.4 13.4 24 15.1 23.8 17.4 C23.6 19.5 21.8 21 19.8 20.9 C17.8 20.8 16.2 19.3 16.1 17.2Z"
                fill={STAMEN_COLOR}
              />
            </g>
            <path
              d="M16.1 17.2 C16 14.9 17.8 13.2 20.1 13.3 C22.4 13.4 24 15.1 23.8 17.4 C23.6 19.5 21.8 21 19.8 20.9 C17.8 20.8 16.2 19.3 16.1 17.2Z"
              fill="none"
              stroke={palette.line}
              strokeWidth=".8"
            />
          </g>
        </g>
      </g>
    </svg>
  )
}

export default Bloom
