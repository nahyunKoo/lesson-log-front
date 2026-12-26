import { getDotLabelPlacement } from './bouquetGeometry'

interface ClassDotProps {
  x: number
  y: number
  angle: number
  selected: boolean
  name: string
  startTime: string
  onSelect: () => void
  groupId?: string
}

// docs/bouquet-spec.md 3: 띠 위 점 — 반마다 하나, 시간 순서로 고정 위치(선택해도
// 안 움직임). 누르는 영역은 44px, 보이는 점은 8px(선택 안 됨)/12px(선택됨).
function ClassDot({ x, y, angle, selected, name, startTime, onSelect, groupId }: ClassDotProps) {
  const label = getDotLabelPlacement(angle, x, y)

  return (
    <>
      <button
        type="button"
        onClick={onSelect}
        aria-label={`${name} ${startTime} 선택`}
        aria-pressed={selected}
        data-testid="class-dot"
        data-group-id={groupId}
        data-dot-x={x}
        data-dot-y={y}
        className="absolute flex items-center justify-center"
        style={{ left: x, top: y, width: 44, height: 44, transform: 'translate(-50%, -50%)' }}
      >
        <span
          className="rounded-full"
          style={
            selected
              ? {
                  width: 12,
                  height: 12,
                  background: 'var(--color-lg-ink-muted)',
                  boxShadow: 'var(--lg-dot-band-selected-ring)',
                }
              : { width: 8, height: 8, background: 'var(--color-lg-dot-band-idle)' }
          }
        />
      </button>
      <span
        className="pointer-events-none absolute whitespace-nowrap"
        style={{ left: label.x, top: label.y, transform: label.transform }}
      >
        {selected ? (
          <>
            <span className="text-lg-sm font-extrabold text-lg-ink">{name}</span>{' '}
            <span className="text-lg-sm font-bold text-lg-ink-faint">{startTime}</span>
          </>
        ) : (
          <span className="text-lg-xs font-bold text-lg-ink-muted">{name}</span>
        )}
      </span>
    </>
  )
}

export default ClassDot
