import { ClassFlower } from '../flower/ClassFlower'
import type { FlowerState } from '../../types/flower'
import type { Group } from '../../types/group'
import { toDateParam } from '../../utils/weekRange'
import type { JustBloomed } from '../../storage/justBloomed'
import { ClassDot } from './ClassDot'
import { Greenery } from './Greenery'
import { VaseBack } from './VaseBack'
import { VaseFront } from './VaseFront'
import {
  angleToPoint,
  BAND_ARC_MAX_DEG,
  BAND_ARC_MIN_DEG,
  BAND_CENTER,
  BAND_DOT_CUT_DEG,
  BAND_RADIUS,
  flowerBoxStyle,
  getDotAngles,
  getFlowerSpec,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  stemStubLine,
} from './bouquetGeometry'

// docs/bouquet-spec.md 4: 화병 위치(크기 112×124는 VaseBack/VaseFront 자체 SVG에).
const VASE_LEFT = 139
const VASE_TOP = 210

// docs/bouquet-spec.md 9 (390×844 한 화면에 맞추기): 꽃병 그림 자체 좌표·각도·
// 크기 비율은 그대로 두고, 전체를 scale(.92)로 줄여 바깥 높이 312px 안에 담는다.
const COMPACT_SCALE = 0.92
const COMPACT_OUTER_HEIGHT = 312
const COMPACT_TOP_MARGIN = -14

export interface TodayClassEntry {
  group: Group
  state: FlowerState
}

interface BouquetSceneProps {
  classes: TodayClassEntry[]
  selectedGroupId: string | null
  onSelect: (groupId: string) => void
  today: Date
  justBloomed: JustBloomed | null
}

// docs/bouquet-spec.md 2: 호는 −128°~+128°만, 점 위치 ±5°는 끊는다 —
// 점 각도로 전체 구간을 잘라 보이는 조각들만 돌려준다.
function getBandArcSegments(dotAngles: number[]): [number, number][] {
  const sorted = [...dotAngles].sort((a, b) => a - b)
  const segments: [number, number][] = []
  let start = BAND_ARC_MIN_DEG

  for (const angle of sorted) {
    const end = angle - BAND_DOT_CUT_DEG
    if (end > start) segments.push([start, end])
    start = angle + BAND_DOT_CUT_DEG
  }
  if (BAND_ARC_MAX_DEG > start) segments.push([start, BAND_ARC_MAX_DEG])

  return segments
}

// docs/bouquet-spec.md: 수업 화면 꽃병 영역. 전체 순서(뒤→앞) = 빛 번짐 →
// 띠 → 화병 뒤 → 잎가지·흰 꽃 → 반별 꽃(선택된 꽃은 그 위) → 화병 앞 →
// 점·이름. 좌표는 전부 scene(폭 390, 화면 전체 폭 기준) 로컬 px.
export function BouquetScene({ classes, selectedGroupId, onSelect, today, justBloomed }: BouquetSceneProps) {
  const count = classes.length
  const dotAngles = getDotAngles(count)
  const flowerSpec = getFlowerSpec(count)
  const arcSegments = getBandArcSegments(dotAngles)

  return (
    <div data-testid="bouquet-outer" style={{ height: COMPACT_OUTER_HEIGHT, marginTop: COMPACT_TOP_MARGIN }}>
      <div
        className="relative"
        data-testid="bouquet-scene"
        style={{
          height: SCENE_HEIGHT,
          width: `min(${SCENE_WIDTH}px, 100vw)`,
          left: '50%',
          transform: `translateX(-50%) scale(${COMPACT_SCALE})`,
          transformOrigin: '50% 0',
        }}
      >
        {/* 1. 꽃 뒤 빛 번짐 */}
        <div
          aria-hidden="true"
          className="orb pointer-events-none absolute rounded-full"
          style={{
            left: '50%',
            top: 80,
            width: 260,
            height: 220,
            transform: 'translateX(-50%)',
            background:
              'radial-gradient(circle, rgba(245,184,213,.55), rgba(248,201,168,.28) 50%, rgba(255,255,255,0) 72%)',
            filter: 'blur(14px)',
            zIndex: 0,
          }}
        />

        {/* 2. 둥근 띠 */}
        <svg
          className="pointer-events-none absolute left-0 top-0"
          width={SCENE_WIDTH}
          height={SCENE_HEIGHT}
          viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
          aria-hidden="true"
          style={{ zIndex: 1 }}
        >
          {arcSegments.map(([start, end]) => {
            const from = angleToPoint(BAND_CENTER.x, BAND_CENTER.y, start, BAND_RADIUS)
            const to = angleToPoint(BAND_CENTER.x, BAND_CENTER.y, end, BAND_RADIUS)
            const largeArc = end - start > 180 ? 1 : 0
            return (
              <path
                key={`${start}-${end}`}
                d={`M ${from.x} ${from.y} A ${BAND_RADIUS} ${BAND_RADIUS} 0 ${largeArc} 1 ${to.x} ${to.y}`}
                fill="none"
                stroke="rgba(176,85,127,.26)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )
          })}
        </svg>

        {/* 3. 화병 뒤 */}
        <div className="absolute" data-testid="vase-back" style={{ left: VASE_LEFT, top: VASE_TOP, zIndex: 2 }}>
          <VaseBack />
        </div>

        {/* 3-1. 줄기 그루터기 — 꽃 SVG 아랫끝(A)에서 화병 입구(P)를 지나 10px
            더 들어간 곳까지. 화병 앞 레이어가 덮으면 줄기가 입구 그림자
            속으로 사라지는 것처럼 보인다(docs/design/bouquet-reference). */}
        <svg
          className="pointer-events-none absolute left-0 top-0"
          width={SCENE_WIDTH}
          height={SCENE_HEIGHT}
          viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
          aria-hidden="true"
          style={{ zIndex: 3 }}
        >
          {classes.map((entry, index) => {
            const theta = flowerSpec.theta[index]
            const length = flowerSpec.length[index]
            const stub = stemStubLine(theta, length)
            return (
              <line
                key={entry.group.id}
                x1={stub.from.x}
                y1={stub.from.y}
                x2={stub.to.x}
                y2={stub.to.y}
                stroke="#7fb57c"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )
          })}
        </svg>

        {/* 4. 잎가지·흰 꽃 */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
          <Greenery />
        </div>

        {/* 5. 반별 꽃 (선택된 꽃은 더 위) */}
        {classes.map((entry, index) => {
          const theta = flowerSpec.theta[index]
          const length = flowerSpec.length[index]
          const isSelected = entry.group.id === selectedGroupId
          const size = isSelected ? flowerSpec.selectedSize : flowerSpec.otherSize
          const color = entry.group.color ?? 'lav'
          const justBloomedHere =
            entry.state === 'bloom' &&
            justBloomed?.groupId === entry.group.id &&
            justBloomed.date === toDateParam(today)

          return (
            <div
              key={entry.group.id}
              data-testid="flower-box"
              data-group-id={entry.group.id}
              data-theta={theta}
              data-length={length}
              data-size={size}
              style={{ ...flowerBoxStyle(theta, length, size), zIndex: isSelected ? 5 : 4 }}
            >
              <ClassFlower color={color} state={entry.state} size={size} justBloomed={justBloomedHere} />
            </div>
          )
        })}

        {/* 6. 화병 앞 — 줄기 끝을 가린다 */}
        <div className="absolute" data-testid="vase-front" style={{ left: VASE_LEFT, top: VASE_TOP, zIndex: 6 }}>
          <VaseFront />
        </div>

        {/* 7. 띠 위 점·이름 */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 7 }}>
          {classes.map((entry, index) => {
            const angle = dotAngles[index]
            const dot = angleToPoint(BAND_CENTER.x, BAND_CENTER.y, angle, BAND_RADIUS)

            return (
              <ClassDot
                key={entry.group.id}
                groupId={entry.group.id}
                x={dot.x}
                y={dot.y}
                angle={angle}
                selected={entry.group.id === selectedGroupId}
                name={entry.group.name}
                startTime={entry.group.schedule?.startTime ?? ''}
                onSelect={() => onSelect(entry.group.id)}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
