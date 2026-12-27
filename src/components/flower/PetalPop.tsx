import type { CSSProperties } from 'react'

import type { GroupColor } from '../../types/group'
import { getFlowerPalette } from './palette'

interface PetalPopProps {
  color: GroupColor
}

// 부모가 relative여야 꽃 가운데에서 흩어진다.
const PETALS: { dx: string; dy: string; r: string; delay: string }[] = [
  { dx: '-34px', dy: '-26px', r: '-40deg', delay: '.25s' },
  { dx: '30px', dy: '-30px', r: '35deg', delay: '.30s' },
  { dx: '-30px', dy: '18px', r: '-120deg', delay: '.35s' },
  { dx: '34px', dy: '16px', r: '110deg', delay: '.40s' },
]

export function PetalPop({ color }: PetalPopProps) {
  const palette = getFlowerPalette(color)

  return (
    <>
      {PETALS.map((petal) => (
        <span
          key={petal.delay}
          aria-hidden="true"
          className="pop absolute h-[11px] w-[7px]"
          style={
            {
              left: '50%',
              top: '45%',
              margin: '-5px 0 0 -3px',
              borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
              background: palette.tint,
              border: `1px solid ${palette.line}`,
              animationDelay: petal.delay,
              '--dx': petal.dx,
              '--dy': petal.dy,
              '--r': petal.r,
            } as CSSProperties
          }
        />
      ))}
    </>
  )
}
