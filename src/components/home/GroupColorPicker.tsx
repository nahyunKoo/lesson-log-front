import type { GroupColor } from '../../types/group'
import { GROUP_COLOR_ORDER } from '../../utils/groupColor'
import { GROUP_COLOR_PALETTE } from '../flower/palette'

interface GroupColorPickerProps {
  value: GroupColor
  onChange: (color: GroupColor) => void
}

export function GroupColorPicker({ value, onChange }: GroupColorPickerProps) {
  return (
    <div>
      <p className="mb-1.5 text-footnote text-foreground-secondary">반 색</p>
      <div className="flex items-center gap-3">
        {GROUP_COLOR_ORDER.map((color) => {
          const palette = GROUP_COLOR_PALETTE[color]
          const isSelected = value === color

          return (
            <button
              key={color}
              type="button"
              onClick={() => onChange(color)}
              aria-label={palette.name}
              aria-pressed={isSelected}
              className="h-9 w-9 shrink-0 rounded-full"
              style={{
                backgroundColor: palette.base,
                boxShadow: isSelected
                  ? `0 0 0 2px var(--color-card), 0 0 0 4px ${palette.line}`
                  : undefined,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
