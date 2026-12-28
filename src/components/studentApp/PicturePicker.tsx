import type { ItemKey } from '../../types/studentApp'
import { ItemPicture } from './ItemPicture'

type PictureOption = ItemKey & { name: string }

interface PicturePickerProps<T extends PictureOption> {
  title: string
  options: T[]
  selectedId: string
  columns: 4 | 5
  onSelect: (option: T) => void
}

export function PicturePicker<T extends PictureOption>({
  title,
  options,
  selectedId,
  columns,
  onSelect,
}: PicturePickerProps<T>) {
  return (
    <section className="px-5 pt-3.5">
      <h2 className="text-ui-body font-semibold">{title}</h2>
      <div className={`mt-2 grid gap-1.5 ${columns === 4 ? 'grid-cols-4' : 'grid-cols-5'}`}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-label={option.name}
            aria-pressed={option.id === selectedId}
            onClick={() => onSelect(option)}
            className="flex min-h-[72px] items-center justify-center overflow-hidden rounded-ui border-2 border-ui-line active:bg-ui-press aria-pressed:border-ui-accent aria-pressed:bg-ui-accent-wash"
          >
            <ItemPicture item={option} />
          </button>
        ))}
      </div>
    </section>
  )
}
