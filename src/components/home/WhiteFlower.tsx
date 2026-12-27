import { STAMEN_COLOR } from '../flower/palette'
import { angleToPoint } from './bouquetGeometry'
import type { WhiteFlowerSpec } from './greeneryGeometry'

const PETAL_ANGLES = [0, 72, 144, 216, 288]

interface WhiteFlowerProps {
  cx: number
  cy: number
  spec: WhiteFlowerSpec
}

export function WhiteFlower({ cx, cy, spec }: WhiteFlowerProps) {
  return (
    <g>
      {PETAL_ANGLES.map((rot) => {
        const petal = angleToPoint(cx, cy, rot, spec.petalOffset)
        return (
          <ellipse
            key={rot}
            cx={petal.x}
            cy={petal.y}
            rx={spec.petalRx}
            ry={spec.petalRy}
            transform={`rotate(${rot} ${petal.x} ${petal.y})`}
            fill="#fff"
            stroke="#e8d8de"
            strokeWidth=".8"
          />
        )
      })}
      <circle cx={cx} cy={cy} r={spec.centerR} fill={STAMEN_COLOR} />
    </g>
  )
}
