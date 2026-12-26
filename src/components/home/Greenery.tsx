import { FLOWER_POINT, SCENE_HEIGHT, SCENE_WIDTH, angleToPoint } from './bouquetGeometry'

const P = FLOWER_POINT

// docs/design/bouquet-reference: P에서 뻗는 6가닥 — 끝점은 공식(angle,length)과
// 일치하지만, 줄기 곡선의 제어점(Q)은 참고 파일의 실제 값을 그대로 쓴다
// (스펙은 "quadratic curve"라고만 하고 제어점을 정하지 않았었다).
const STRANDS: { angle: number; length: number; controlX: number; controlY: number }[] = [
  { angle: -70, length: 104, controlX: 149.6, controlY: 202.8 },
  { angle: -48, length: 96, controlX: 152.6, controlY: 205.3 },
  { angle: 48, length: 98, controlX: 238.1, controlY: 204.6 },
  { angle: 72, length: 100, controlX: 239.5, controlY: 205.0 },
  { angle: -18, length: 88, controlX: 190.9, controlY: 185.1 },
  { angle: 20, length: 86, controlX: 200.3, controlY: 186.2 },
]

// 잎 3가지 모양(몸통 path + 가운데 잎맥 세로선의 끝 y) — 참고 파일 그대로.
const LEAF_SHAPES = {
  long: { d: 'M0 0 C-5.9 -3.9 -5.2 -11.0 0 -13.0 C5.2 -11.0 5.9 -3.9 0 0Z', veinY: -10.4 },
  short: { d: 'M0 0 C-5.0 -3.3 -4.4 -9.3 0 -11.0 C4.4 -9.3 5.0 -3.3 0 0Z', veinY: -8.8 },
  tip: { d: 'M0 0 C-5.4 -3.6 -4.8 -10.2 0 -12.0 C4.8 -10.2 5.4 -3.6 0 0Z', veinY: -9.6 },
} as const

type LeafKind = keyof typeof LEAF_SHAPES

// 가닥마다 고정 위치의 잎 4~5장(참고 파일 좌표 그대로). |각도|>40인 가닥(흰 꽃이
// 끝에 붙는 4개)은 4장, 나머지 2개(-18, 20)는 끝에 흰 꽃 대신 잎 하나가 더 붙어 5장.
const LEAVES: { x: number; y: number; rot: number; kind: LeafKind }[] = [
  // strand -70
  { x: 146.1, y: 212.2, rot: -15, kind: 'long' },
  { x: 130.5, y: 206.5, rot: -125, kind: 'long' },
  { x: 116.8, y: 201.5, rot: -15, kind: 'long' },
  { x: 104.1, y: 196.9, rot: -125, kind: 'short' },
  // strand -48
  { x: 159.3, y: 197.9, rot: 7, kind: 'long' },
  { x: 147.9, y: 187.6, rot: -103, kind: 'long' },
  { x: 137.9, y: 178.6, rot: 7, kind: 'long' },
  { x: 128.7, y: 170.3, rot: -103, kind: 'short' },
  // strand 48
  { x: 231.4, y: 197.2, rot: 103, kind: 'long' },
  { x: 243.1, y: 186.7, rot: -7, kind: 'long' },
  { x: 253.3, y: 177.5, rot: 103, kind: 'long' },
  { x: 262.7, y: 169.0, rot: -7, kind: 'short' },
  // strand 72
  { x: 242.6, y: 214.5, rot: 127, kind: 'long' },
  { x: 257.8, y: 209.6, rot: 17, kind: 'long' },
  { x: 271.1, y: 205.3, rot: 127, kind: 'long' },
  { x: 283.4, y: 201.3, rot: 17, kind: 'short' },
  // strand -18 (끝에 잎 하나 추가)
  { x: 181.4, y: 188.2, rot: 37, kind: 'long' },
  { x: 177.1, y: 174.8, rot: -73, kind: 'long' },
  { x: 173.2, y: 163.0, rot: 37, kind: 'long' },
  { x: 169.7, y: 152.2, rot: -73, kind: 'short' },
  { x: 167.8, y: 146.3, rot: -18, kind: 'tip' },
  // strand 20 (끝에 잎 하나 추가)
  { x: 209.7, y: 189.6, rot: 75, kind: 'long' },
  { x: 214.4, y: 176.7, rot: -35, kind: 'long' },
  { x: 218.5, y: 165.3, rot: 75, kind: 'long' },
  { x: 222.4, y: 154.8, rot: -35, kind: 'short' },
  { x: 224.4, y: 149.2, rot: 20, kind: 'tip' },
]

// 흰 꽃(꽃잎 5장 + 노란 수술) 두 크기 — 가닥 끝(큰 것)과 고정 위치(작은 것).
const BIG_WHITE_FLOWER = { petalRx: 3.4, petalRy: 4.8, petalOffset: 4.43, centerR: 1.8 }
const SMALL_WHITE_FLOWER = { petalRx: 2.7, petalRy: 3.9, petalOffset: 3.6, centerR: 1.4 }

// docs/bouquet-spec.md 6: |각도| > 40인 가닥 끝에만 큰 흰 꽃.
const BIG_FLOWER_CENTERS = STRANDS.filter((s) => Math.abs(s.angle) > 40).map((s) =>
  angleToPoint(P.x, P.y, s.angle, s.length),
)

// P 기준 고정 좌표의 작은 흰 꽃 4개.
const SMALL_FLOWER_CENTERS = [
  { x: P.x - 62, y: P.y - 58 },
  { x: P.x + 66, y: P.y - 52 },
  { x: P.x - 30, y: P.y - 96 },
  { x: P.x + 34, y: P.y - 92 },
]

function Leaf({ x, y, rot, kind }: { x: number; y: number; rot: number; kind: LeafKind }) {
  const shape = LEAF_SHAPES[kind]
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={shape.d} fill="#a8d3a0" stroke="#7fb57c" strokeWidth="1" />
      <path d={`M0 -2 L0 ${shape.veinY}`} stroke="#7fb57c" strokeWidth=".7" opacity=".6" />
    </g>
  )
}

function WhiteFlower({
  cx,
  cy,
  spec,
}: {
  cx: number
  cy: number
  spec: typeof BIG_WHITE_FLOWER
}) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((rot) => {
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
      <circle cx={cx} cy={cy} r={spec.centerR} fill="#f6c45a" />
    </g>
  )
}

// docs/design/bouquet-reference: 잎가지·작은 흰 꽃 (z 2) — 반별 꽃보다 먼저
// (뒤에) 그려서 꽃다발 바닥을 채운다. 가닥 끝점·잎·흰 꽃 위치는 전부 참고
// 파일의 실제 좌표를 그대로 옮긴 것(공식으로 재계산하지 않음).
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
        return (
          <path
            key={strand.angle}
            d={`M${P.x} ${P.y} Q${strand.controlX} ${strand.controlY} ${end.x} ${end.y}`}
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
        <WhiteFlower key={`${center.x}-${center.y}`} cx={center.x} cy={center.y} spec={BIG_WHITE_FLOWER} />
      ))}
      {SMALL_FLOWER_CENTERS.map((center) => (
        <WhiteFlower key={`${center.x}-${center.y}`} cx={center.x} cy={center.y} spec={SMALL_WHITE_FLOWER} />
      ))}
    </svg>
  )
}

export default Greenery
