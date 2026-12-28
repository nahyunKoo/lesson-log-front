import type { HistoryItem } from '../../utils/studentHomework'
import { CoinAmount } from '../coin/CoinAmount'

interface HistoryRowProps {
  item: HistoryItem
}

export function HistoryRow({ item: { title, detail, coins } }: HistoryRowProps) {
  return (
    <li className="flex min-h-17 items-center gap-3 border-b border-ui-line px-5 py-2">
      <div className="min-w-0 flex-1">
        <p className="text-ui-control font-semibold">{title}</p>
        <p className="text-ui-note wrap-anywhere text-ui-ink-sub">{detail}</p>
      </div>
      {coins > 0 && <CoinAmount size="small" sign="+" amount={coins} />}
    </li>
  )
}
