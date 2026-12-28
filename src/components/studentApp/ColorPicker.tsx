import { CHARACTER_COLORS } from '../../utils/characterColors'

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div role="group" aria-label="색" className="grid grid-cols-5 px-3 min-[390px]:grid-cols-10">
      {CHARACTER_COLORS.map((color) => (
        <button
          key={color.value}
          type="button"
          aria-label={color.name}
          aria-pressed={color.value === value}
          onClick={() => onChange(color.value)}
          className="group flex h-11 items-center justify-center"
        >
          <span
            style={{ backgroundColor: color.value }}
            className="h-7 w-7 rounded-full border border-ui-ink/15 group-active:scale-90 group-aria-pressed:ring-2 group-aria-pressed:ring-ui-accent group-aria-pressed:ring-offset-2"
          />
        </button>
      ))}
    </div>
  )
}
