import { FLOWER_POINT, SCENE_HEIGHT, SCENE_WIDTH, angleToPoint } from './bouquetGeometry'

const P = FLOWER_POINT

// docs/bouquet-spec.md 6: P에서 뻗는 6가닥(각도, 길이).
const STRANDS: { angle: number; length: number }[] = [
  { angle: -70, length: 104 },
  { angle: -48, length: 96 },
  { angle: 48, length: 98 },
  { angle: 72, length: 100 },
  { angle: -18, length: 88 },
  { angle: 20, length: 86 },
]

// 잎을 놓는 지점(가닥 길이 비율) — 마지막(93%)만 11px, 나머지는 13px.
const LEAF_STOPS = [
  { t: 0.5, length: 13 },
  { t: 0.66, length: 13 },
  { t: 0.8, length: 13 },
  { t: 0.93, length: 11 },
]

// P 기준 고정 좌표의 작은 흰 꽃 4개(반지름 6.5).
const EXTRA_WHITE_FLOWERS = [
  { x: P.x - 62, y: P.y - 58 },
  { x: P.x + 66, y: P.y - 52 },
  { x: P.x - 30, y: P.y - 96 },
  { x: P.x + 34, y: P.y - 92 },
]

function quadraticPoint(
  p0: { x: number; y: number },
  c: { x: number; y: number },
  p1: { x: number; y: number },
  t: number,
): { x: number; y: number } {
  const mt = 1 - t
  return {
    x: mt * mt * p0.x + 2 * mt * t * c.x + t * t * p1.x,
    y: mt * mt * p0.y + 2 * mt * t * c.y + t * t * p1.y,
  }
}

// 가닥의 둥근 bow를 위한 조정 제어점 — 스펙은 "quadratic curve"라고만 하고
// 제어점은 정하지 않아, 자연스러운 곡선이 되게 가닥 중간쯤에서 각도를 살짝
// 더 벌려 둔다.
function strandControlPoint(angle: number, length: number): { x: number; y: number } {
  return angleToPoint(P.x, P.y, angle * 1.3, length * 0.55)
}

function petalFlowerPaths(cx: number, cy: number, radius: number): string[] {
  const petalLength = radius * 1.7
  const petalWidth = radius * 0.62
  return [0, 72, 144, 216, 288].map((rot) => {
    const rad = (rot * Math.PI) / 180
    const tipX = cx + petalLength * Math.sin(rad)
    const tipY = cy - petalLength * Math.cos(rad)
    const perpX = Math.cos(rad) * petalWidth
    const perpY = Math.sin(rad) * petalWidth
    const midX = cx + (petalLength * 0.55) * Math.sin(rad)
    const midY = cy - (petalLength * 0.55) * Math.cos(rad)
    return `M${cx} ${cy} Q${midX - perpX} ${midY - perpY} ${tipX} ${tipY} Q${midX + perpX} ${midY + perpY} ${cx} ${cy} Z`
  })
}

function SmallWhiteFlower({ cx, cy, radius }: { cx: number; cy: number; radius: number }) {
  return (
    <g>
      {petalFlowerPaths(cx, cy, radius).map((d) => (
        <path key={d} d={d} fill="#ffffff" stroke="rgba(170,162,179,.45)" strokeWidth=".6" />
      ))}
      <circle cx={cx} cy={cy} r={radius * 0.32} fill="#f6c45a" />
    </g>
  )
}

function Leaf({ x, y, angle, length }: { x: number; y: number; angle: number; length: number }) {
  const rad = (angle * Math.PI) / 180
  const tipX = x + length * Math.sin(rad)
  const tipY = y - length * Math.cos(rad)
  const width = length * 0.46
  const perpX = Math.cos(rad) * width
  const perpY = Math.sin(rad) * width
  const d = `M${x} ${y} Q${x - perpX} ${y - perpY} ${tipX} ${tipY} Q${x + perpX} ${y + perpY} ${x} ${y} Z`
  return <path d={d} fill="#a8d3a0" stroke="#7fb57c" strokeWidth="1" />
}

// docs/bouquet-spec.md 6: 잎가지·작은 흰 꽃 (z 2) — 반별 꽃보다 먼저(뒤에)
// 그려서 꽃다발 바닥을 채운다.
function Greenery() {
  return (
    <svg
      className="pointer-events-none absolute left-0 top-0"
      width={SCENE_WIDTH}
      height={SCENE_HEIGHT}
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      aria-hidden="true"
    >
      {STRANDS.map((strand) => {
        const end = angleToPoint(P.x, P.y, strand.angle, strand.length)
        const control = strandControlPoint(strand.angle, strand.length)
        const path = `M${P.x} ${P.y} Q${control.x} ${control.y} ${end.x} ${end.y}`

        return (
          <g key={strand.angle}>
            <path d={path} stroke="#86bb80" strokeWidth="1.8" fill="none" />
            {LEAF_STOPS.map((stop, index) => {
              const point = quadraticPoint(P, control, end, stop.t)
              const leafAngle = strand.angle + (index % 2 === 0 ? -55 : 55)
              return (
                <Leaf
                  key={stop.t}
                  x={point.x}
                  y={point.y}
                  angle={leafAngle}
                  length={stop.length}
                />
              )
            })}
            {Math.abs(strand.angle) > 40 && <SmallWhiteFlower cx={end.x} cy={end.y} radius={8} />}
          </g>
        )
      })}

      {EXTRA_WHITE_FLOWERS.map((flower) => (
        <SmallWhiteFlower key={`${flower.x}-${flower.y}`} cx={flower.x} cy={flower.y} radius={6.5} />
      ))}
    </svg>
  )
}

export default Greenery
