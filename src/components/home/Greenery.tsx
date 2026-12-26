import { angleToPoint, FLOWER_POINT, SCENE_HEIGHT, SCENE_WIDTH } from './bouquetGeometry'
import {
  BIG_FLOWER_CENTERS,
  BIG_WHITE_FLOWER,
  LEAVES,
  SMALL_FLOWER_CENTERS,
  SMALL_WHITE_FLOWER,
  STRANDS,
} from './greeneryGeometry'
import { Leaf } from './Leaf'
import { WhiteFlower } from './WhiteFlower'

export function Greenery() {
  return (
    <svg
      className="pointer-events-none absolute left-0 top-0"
      width={SCENE_WIDTH}
      height={SCENE_HEIGHT}
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      aria-hidden="true"
    >
      {STRANDS.map((strand) => {
        const end = angleToPoint(FLOWER_POINT.x, FLOWER_POINT.y, strand.angle, strand.length)
        return (
          <path
            key={strand.angle}
            d={`M${FLOWER_POINT.x} ${FLOWER_POINT.y} Q${strand.controlX} ${strand.controlY} ${end.x} ${end.y}`}
            stroke="#86bb80"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
        )
      })}

      {LEAVES.map((leaf, index) => (
        <Leaf key={index} {...leaf} />
      ))}

      {BIG_FLOWER_CENTERS.map((center) => (
        <WhiteFlower
          key={`${center.x}-${center.y}`}
          cx={center.x}
          cy={center.y}
          spec={BIG_WHITE_FLOWER}
        />
      ))}
      {SMALL_FLOWER_CENTERS.map((center) => (
        <WhiteFlower
          key={`${center.x}-${center.y}`}
          cx={center.x}
          cy={center.y}
          spec={SMALL_WHITE_FLOWER}
        />
      ))}
    </svg>
  )
}
