import { MinusIcon, PlusIcon } from '../common/icons'

const MAX_PAGES = 30
const BUTTON_CLASS =
  'flex h-11 w-11 items-center justify-center rounded-full border border-ui-border active:bg-ui-press disabled:text-ui-border'

interface PageCountStepperProps {
  value: number
  onChange: (value: number) => void
}

export function PageCountStepper({ value, onChange }: PageCountStepperProps) {
  return (
    <div role="group" aria-label="한 권당 쪽수" className="flex items-center px-5 pb-2">
      <span className="flex-1 text-ui-body font-medium">한 권당</span>
      <button
        type="button"
        aria-label="한 쪽 줄이기"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className={BUTTON_CLASS}
      >
        <MinusIcon />
      </button>
      <output className="w-17 text-center text-ui-control font-semibold tabular-nums">
        {value}쪽
      </output>
      <button
        type="button"
        aria-label="한 쪽 늘리기"
        disabled={value >= MAX_PAGES}
        onClick={() => onChange(value + 1)}
        className={BUTTON_CLASS}
      >
        <PlusIcon />
      </button>
    </div>
  )
}
