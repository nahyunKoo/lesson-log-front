import { MinusIcon, PlusIcon } from '../common/icons'

const STEP = 5
const MIN = 5
const MAX = 100
const BUTTON_CLASS =
  'flex h-11 w-11 items-center justify-center rounded-full border border-ui-border active:bg-ui-press disabled:text-ui-border'

interface CoinStepperProps {
  value: number
  onChange: (value: number) => void
}

export function CoinStepper({ value, onChange }: CoinStepperProps) {
  return (
    <div className="flex items-center text-ui-body">
      <span className="flex-1 font-medium">한 사람당</span>
      <button
        type="button"
        aria-label={`${STEP}개 줄이기`}
        disabled={value <= MIN}
        onClick={() => onChange(value - STEP)}
        className={BUTTON_CLASS}
      >
        <MinusIcon />
      </button>
      <output aria-live="polite" className="w-16 text-center text-ui-control font-semibold">
        {value}개
      </output>
      <button
        type="button"
        aria-label={`${STEP}개 늘리기`}
        disabled={value >= MAX}
        onClick={() => onChange(value + STEP)}
        className={BUTTON_CLASS}
      >
        <PlusIcon />
      </button>
    </div>
  )
}
