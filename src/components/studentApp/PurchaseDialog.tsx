import type { ShopItem, StudentLook } from '../../types/studentApp'
import { getTotalPrice } from '../../utils/fitting'
import { getFaceUrl } from '../character/characterSprite'
import { getPlacePicture } from '../character/itemIcon'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { FailureNotice } from '../common/FailureNotice'

interface PurchaseDialogProps {
  items: ShopItem[]
  look: StudentLook
  coins: number
  isBuying: boolean
  hasFailed: boolean
  onBuy: () => void
  onClose: () => void
}

export function PurchaseDialog({
  items,
  look,
  coins,
  isBuying,
  hasFailed,
  onBuy,
  onClose,
}: PurchaseDialogProps) {
  const price = getTotalPrice(items)
  const isOnlyPlace = items.every(({ slot }) => slot === 'place')

  return (
    <Dialog title={items.map(({ name }) => name).join(', ')} onClose={onClose}>
      <p className="mt-1 text-ui-body text-ui-ink-sub">구매하면 {coins - price}코인이 남아요</p>
      <div className="flex h-[160px] items-center justify-center">
        <img
          alt=""
          src={isOnlyPlace ? getPlacePicture(look.place) : getFaceUrl(look)}
          className={`[image-rendering:pixelated] ${isOnlyPlace ? 'h-[120px] w-[200px]' : 'h-[144px] w-[120px]'}`}
        />
      </div>
      {hasFailed && <FailureNotice message="구매하지 못했어요" onRetry={onBuy} />}
      <div className="mt-2 flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          취소
        </Button>
        <Button
          className="flex-[2]"
          aria-disabled={isBuying}
          onClick={isBuying ? undefined : onBuy}
        >
          {price}코인으로 구매
        </Button>
      </div>
    </Dialog>
  )
}
