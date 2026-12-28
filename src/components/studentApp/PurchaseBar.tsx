import type { ShopItem } from '../../types/studentApp'
import { getTotalPrice } from '../../utils/fitting'
import { Button } from '../common/Button'

interface PurchaseBarProps {
  items: ShopItem[]
  coins: number
  onCancel: () => void
  onBuy: () => void
}

export function PurchaseBar({ items, coins, onCancel, onBuy }: PurchaseBarProps) {
  const price = getTotalPrice(items)
  const missingCoins = price - coins

  return (
    <div className="shrink-0 border-t border-ui-line bg-white px-5 pt-1.5 pb-ui-bar">
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 truncate text-ui-body font-semibold">
          {items.map(({ name }) => name).join(', ')}
        </p>
        <Button variant="text" className="-mr-3 shrink-0" onClick={onCancel}>
          취소
        </Button>
      </div>
      <Button className="w-full" disabled={missingCoins > 0} onClick={onBuy}>
        {missingCoins > 0 ? `${missingCoins}코인 더 필요해요` : `${price}코인으로 구매`}
      </Button>
    </div>
  )
}
