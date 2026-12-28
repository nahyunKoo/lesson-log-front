import { useRef, useState } from 'react'

import {
  type MyCharacterHandle,
  MyCharacterScene,
} from '../../components/character/MyCharacterScene'
import { CoinAmount } from '../../components/coin/CoinAmount'
import { Toast } from '../../components/common/Toast'
import { useToast } from '../../components/common/useToast'
import { ColorPicker } from '../../components/studentApp/ColorPicker'
import { PickerTabs } from '../../components/studentApp/PickerTabs'
import { PurchaseBar } from '../../components/studentApp/PurchaseBar'
import { PurchaseDialog } from '../../components/studentApp/PurchaseDialog'
import { ShopItemTile } from '../../components/studentApp/ShopItemTile'
import { useCountTo } from '../../components/studentApp/useCountTo'
import type { ItemSlot, StudentShop } from '../../types/studentApp'
import { StudentSaveNotice } from './StudentSaveNotice'
import { useFitting } from './useFitting'

const SLOTS: { value: ItemSlot; label: string }[] = [
  { value: 'shape', label: '캐릭터' },
  { value: 'hat', label: '모자' },
  { value: 'glasses', label: '안경' },
  { value: 'outfit', label: '옷' },
  { value: 'place', label: '배경' },
]
const SHORT_SCREEN = 640

interface ShopProps {
  shop: StudentShop
}

export function Shop({ shop }: ShopProps) {
  const characterRef = useRef<MyCharacterHandle>(null)
  const [slot, setSlot] = useState<ItemSlot>('shape')
  const [isConfirming, setIsConfirming] = useState(false)
  const { message, showToast } = useToast()
  const shownCoins = useCountTo(shop.coins)
  const { look, triedItems, purchase, select, pickColor, cancel } = useFitting(shop, (items) => {
    setIsConfirming(false)
    showToast(`${items.map(({ name }) => name).join(', ')} 구매했어요`)
    characterRef.current?.jump()
  })

  const closeDialog = () => {
    purchase.reset()
    setIsConfirming(false)
  }

  return (
    <>
      <h1 className="sr-only">상점</h1>
      <div className="relative h-[min(318px,37dvh)] shrink-0">
        <MyCharacterScene
          ref={characterRef}
          look={look}
          place={look.place}
          pixelSize={window.innerHeight < SHORT_SCREEN ? 4 : 5}
        />
        <div className="absolute top-2 right-3 flex h-11 items-center rounded-ui bg-white px-3">
          <CoinAmount size="large" amount={shownCoins} />
        </div>
      </div>
      <PickerTabs label="종류" options={SLOTS} value={slot} onChange={setSlot} />
      <StudentSaveNotice />
      <div
        key={slot}
        className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${
          triedItems.length > 0 ? '' : 'pb-ui-bar'
        }`}
      >
        {slot === 'shape' && <ColorPicker value={look.color} onChange={pickColor} />}
        <div className="grid grid-cols-4 gap-1 px-3 py-2.5">
          {shop.items
            .filter((item) => item.slot === slot)
            .map((item) => (
              <ShopItemTile
                key={item.id}
                item={item}
                isSelected={look[slot] === item.id}
                onSelect={() => {
                  select(item)
                  characterRef.current?.jump()
                }}
              />
            ))}
        </div>
      </div>
      {triedItems.length > 0 && (
        <PurchaseBar
          items={triedItems}
          coins={shop.coins}
          onCancel={cancel}
          onBuy={() => setIsConfirming(true)}
        />
      )}
      {isConfirming && triedItems.length > 0 && (
        <PurchaseDialog
          items={triedItems}
          look={look}
          coins={shop.coins}
          isBuying={purchase.isPending}
          hasFailed={purchase.isError}
          onBuy={() => purchase.mutate()}
          onClose={closeDialog}
        />
      )}
      <Toast isAtTop message={message} />
    </>
  )
}
