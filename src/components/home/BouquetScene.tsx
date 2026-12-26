import type { JustBloomed } from '../../storage/justBloomed'
import type { ClassWithState } from '../../utils/flowerState'
import { toDateParam } from '../../utils/weekRange'
import { ClassFlower } from '../flower/ClassFlower'
import { BouquetBand } from './BouquetBand'
import {
  angleToPoint,
  BAND_CENTER,
  BAND_RADIUS,
  flowerBoxStyle,
  getDotAngles,
  getFlowerSpec,
  SCENE_HEIGHT,
  SCENE_WIDTH,
} from './bouquetGeometry'
import { BouquetStems } from './BouquetStems'
import { ClassDot } from './ClassDot'
import { Greenery } from './Greenery'
import { VaseBack } from './VaseBack'
import { VaseFront } from './VaseFront'

const VASE_LEFT = 139
const VASE_TOP = 210

const COMPACT_SCALE = 0.92
const COMPACT_OUTER_HEIGHT = 312
const COMPACT_TOP_MARGIN = -14

interface BouquetSceneProps {
  classes: ClassWithState[]
  selectedGroupId: string | null
  onSelect: (groupId: string) => void
  today: Date
  justBloomed: JustBloomed | null
}

export function BouquetScene({
  classes,
  selectedGroupId,
  onSelect,
  today,
  justBloomed,
}: BouquetSceneProps) {
  const count = classes.length
  const dotAngles = getDotAngles(count)
  const flowerSpec = getFlowerSpec(count)

  return (
    <div
      data-testid="bouquet-outer"
      style={{ height: COMPACT_OUTER_HEIGHT, marginTop: COMPACT_TOP_MARGIN }}
    >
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

        <BouquetBand dotAngles={dotAngles} />

        <div
          className="absolute"
          data-testid="vase-back"
          style={{ left: VASE_LEFT, top: VASE_TOP, zIndex: 2 }}
        >
          <VaseBack />
        </div>

        <BouquetStems spec={flowerSpec} count={count} />

        <div style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
          <Greenery />
        </div>

        {classes.map((entry, index) => {
          const theta = flowerSpec.theta[index] ?? 0
          const length = flowerSpec.length[index] ?? 0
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
              <ClassFlower
                color={color}
                state={entry.state}
                size={size}
                justBloomed={justBloomedHere}
              />
            </div>
          )
        })}

        <div
          className="absolute"
          data-testid="vase-front"
          style={{ left: VASE_LEFT, top: VASE_TOP, zIndex: 6 }}
        >
          <VaseFront />
        </div>

        <div style={{ position: 'absolute', inset: 0, zIndex: 7 }}>
          {classes.map((entry, index) => {
            const angle = dotAngles[index] ?? 0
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
