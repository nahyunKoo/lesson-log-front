const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
const KEY_STYLE =
  'h-14 rounded-ui font-semibold tabular-nums active:bg-ui-press [@media(max-height:600px)]:h-12'

interface CodeKeypadProps {
  code: string
  length: number
  onChange: (code: string) => void
}

export function CodeKeypad({ code, length, onChange }: CodeKeypadProps) {
  const press = (digit: string) => onChange((code + digit).slice(0, length))

  return (
    <div role="group" aria-label="숫자판" className="grid grid-cols-3">
      {DIGITS.map((digit) => (
        <button
          key={digit}
          type="button"
          className={`text-[22px] ${KEY_STYLE}`}
          onClick={() => press(digit)}
        >
          {digit}
        </button>
      ))}
      <button
        type="button"
        className={`col-start-2 text-[22px] ${KEY_STYLE}`}
        onClick={() => press('0')}
      >
        0
      </button>
      <button
        type="button"
        className={`${KEY_STYLE} text-ui-control`}
        onClick={() => onChange(code.slice(0, -1))}
      >
        지우기
      </button>
    </div>
  )
}
