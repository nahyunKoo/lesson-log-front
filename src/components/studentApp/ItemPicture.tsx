import type { ItemKey } from '../../types/studentApp'
import { getItemIcon } from '../character/itemIcon'

interface ItemPictureProps {
  item: ItemKey
}

export function ItemPicture({ item }: ItemPictureProps) {
  const { url, width, height } = getItemIcon(item)
  return (
    <span className="flex h-13 items-center justify-center">
      <img
        alt=""
        src={url}
        width={width}
        height={height}
        className="max-w-none [image-rendering:pixelated]"
      />
    </span>
  )
}
