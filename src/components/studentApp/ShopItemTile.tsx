import type { ShopItem } from '../../types/studentApp'
import { isAlwaysWorn } from '../../utils/fitting'
import { CoinAmount } from '../coin/CoinAmount'
import { ItemPicture } from './ItemPicture'

interface ShopItemTileProps {
  item: ShopItem
  isSelected: boolean
  onSelect: () => void
}

export function ShopItemTile({ item, isSelected, onSelect }: ShopItemTileProps) {
  const wornLabel = isAlwaysWorn(item.slot) ? '사용 중' : '착용 중'

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className="flex min-h-[104px] flex-col items-center gap-0.5 rounded-ui border-2 border-transparent px-0.5 py-2 text-ui-note active:bg-ui-press aria-pressed:border-ui-accent aria-pressed:bg-ui-accent-wash"
    >
      <ItemPicture item={item} />
      <span>{item.name}</span>
      {item.isOwned ? (
        <span className="font-semibold text-ui-accent-press">
          {isSelected ? wornLabel : '보유'}
        </span>
      ) : (
        <CoinAmount size="small" amount={item.price} />
      )}
    </button>
  )
}
