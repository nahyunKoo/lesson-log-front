import type { CoinRecord } from '../../types/coin'
import { formatSlashDate } from '../../utils/weekRange'
import { Button } from '../common/Button'

interface CoinRowProps {
  record: CoinRecord
  isDisabled: boolean
  onCancel: () => void
}

export function CoinRow({ record, isDisabled, onCancel }: CoinRowProps) {
  const { date, reason, groupName, amount, isGift } = record

  return (
    <li className="flex min-h-13 items-center gap-2 border-b border-ui-line px-5 py-1 text-ui-body">
      <time dateTime={date} className="w-12 shrink-0 text-ui-ink-sub tabular-nums">
        {formatSlashDate(date)}
      </time>
      <span className="min-w-0 flex-1 wrap-anywhere">
        {reason}
        {groupName && <span className="block text-ui-note text-ui-ink-sub">{groupName}</span>}
      </span>
      {isGift && (
        <Button
          variant="text"
          className="text-ui-body font-medium text-ui-ink-sub"
          aria-label={`${reason} ${amount}개 취소`}
          disabled={isDisabled}
          onClick={onCancel}
        >
          취소
        </Button>
      )}
      <span className="min-w-9 shrink-0 text-right font-semibold tabular-nums">+{amount}</span>
    </li>
  )
}
