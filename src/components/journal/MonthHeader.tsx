import { Button } from '../common/Button'
import { ChevronLeftIcon, ChevronRightIcon } from '../common/icons'

interface MonthHeaderProps {
  date: Date
  isToday: boolean
  onMove: (months: number) => void
  onToday: () => void
}

const ARROW_CLASS = 'flex h-11 w-11 items-center justify-center rounded-full active:bg-ui-press'

export function MonthHeader({ date, isToday, onMove, onToday }: MonthHeaderProps) {
  return (
    <header className="flex min-h-13 shrink-0 items-center px-2">
      <button type="button" aria-label="이전 달" onClick={() => onMove(-1)} className={ARROW_CLASS}>
        <ChevronLeftIcon className="h-6 w-6" />
      </button>
      <h1 className="text-ui-title font-bold tabular-nums">
        {date.getFullYear()}년 {date.getMonth() + 1}월
      </h1>
      <button type="button" aria-label="다음 달" onClick={() => onMove(1)} className={ARROW_CLASS}>
        <ChevronRightIcon className="h-6 w-6" />
      </button>
      <Button variant="text" className="ml-auto" disabled={isToday} onClick={onToday}>
        오늘
      </Button>
    </header>
  )
}
