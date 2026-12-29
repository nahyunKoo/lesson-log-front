import { MinusIcon, PlusIcon } from '../common/icons'

const BUTTON_CLASS =
  'flex h-11 w-11 items-center justify-center rounded-full border border-ui-border active:bg-ui-press disabled:text-ui-border'

interface CoinStepperProps {
  label: string
  note?: string
  value: number
  step: number
  max: number
  onChange: (value: number) => void
}

export function CoinStepper({ label, note, value, step, max, onChange }: CoinStepperProps) {
  return (
    <div className="flex items-center text-ui-body">
      <span className="flex-1 font-medium">
        {label}
        {note && <span className="block text-ui-note font-normal text-ui-ink-sub">{note}</span>}
      </span>
      <button
        type="button"
        aria-label={`${step}개 줄이기`}
        disabled={value <= step}
        onClick={() => onChange(value - step)}
        className={BUTTON_CLASS}
      >
        <MinusIcon />
      </button>
      <output aria-live="polite" className="w-16 text-center text-ui-control font-semibold">
        {value}개
      </output>
      <button
        type="button"
        aria-label={`${step}개 늘리기`}
        disabled={value >= max}
        onClick={() => onChange(value + step)}
        className={BUTTON_CLASS}
      >
        <PlusIcon />
      </button>
    </div>
  )
}
