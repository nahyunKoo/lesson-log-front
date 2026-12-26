import { bandArcPath, getBandArcSegments, SCENE_HEIGHT, SCENE_WIDTH } from './bouquetGeometry'

interface BouquetBandProps {
  dotAngles: number[]
}

export function BouquetBand({ dotAngles }: BouquetBandProps) {
  return (
    <svg
      className="pointer-events-none absolute left-0 top-0"
      width={SCENE_WIDTH}
      height={SCENE_HEIGHT}
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      aria-hidden="true"
      style={{ zIndex: 1 }}
    >
      {getBandArcSegments(dotAngles).map(([start, end]) => (
        <path
          key={start}
          d={bandArcPath(start, end)}
          fill="none"
          stroke="rgba(176,85,127,.26)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}
