import { STEM_COLOR } from '../flower/palette'
import { type FlowerSpec, SCENE_HEIGHT, SCENE_WIDTH, stemStubLine } from './bouquetGeometry'

interface BouquetStemsProps {
  spec: FlowerSpec
  count: number
}

export function BouquetStems({ spec, count }: BouquetStemsProps) {
  return (
    <svg
      className="pointer-events-none absolute left-0 top-0"
      width={SCENE_WIDTH}
      height={SCENE_HEIGHT}
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      aria-hidden="true"
      style={{ zIndex: 3 }}
    >
      {Array.from({ length: count }, (_, index) => {
        const { from, to } = stemStubLine(spec.theta[index] ?? 0, spec.length[index] ?? 0)
        return (
          <line
            key={index}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke={STEM_COLOR}
            strokeWidth="3"
            strokeLinecap="round"
          />
        )
      })}
    </svg>
  )
}
